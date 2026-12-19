import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartComponent } from '../../shared/chart/chart.component';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import { LifeService } from '../../core/services/life.service';
import { LanguageService } from '../../core/services/language.service';
import type { DailySummary, PokerSession, RangeSummary } from '../../core/models/session.model';
import type { BalanceResponse, BankrollTransaction } from '../../core/models/bankroll.model';
import type {
  BusinessActivity,
  FinanceRecord,
  Goal,
  HouseholdItem,
  HouseholdLog,
  LifeOverview,
  TransportLog,
} from '../../core/models/life.model';
import { MOODS, errorText, localDay, money, tone } from '../../core/util/format';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, ChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private sessions = inject(SessionService);
  private bankroll = inject(BankrollService);
  private life = inject(LifeService);
  private language = inject(LanguageService);

  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly moods = MOODS;
  protected readonly today = signal<DailySummary | null>(null);
  protected readonly month = signal<RangeSummary | null>(null);
  protected readonly balance = signal<BalanceResponse | null>(null);
  protected readonly overview = signal<LifeOverview | null>(null);
  protected readonly recent = signal<PokerSession[]>([]);
  protected readonly recentFinance = signal<FinanceRecord[]>([]);
  protected readonly bankrollTxs = signal<BankrollTransaction[]>([]);
  protected readonly householdLogs = signal<HouseholdLog[]>([]);
  protected readonly transportLogs = signal<TransportLog[]>([]);
  protected readonly businessActs = signal<BusinessActivity[]>([]);
  protected readonly lowStock = signal<HouseholdItem[]>([]);
  protected readonly goals = signal<Goal[]>([]);
  protected readonly error = signal<string | null>(null);

  /** 4 dynamic mini bar-chart strips driven by real backend records (baseline 8% when empty). */
  protected readonly miniBars = computed(() => {
    const to7Bars = (vals: number[]) => {
      if (vals.length === 0) return [8, 8, 8, 8, 8, 8, 8];
      const slice = vals.slice(-7);
      const max = Math.max(1, ...slice.map((v) => Math.abs(v)));
      const heights = slice.map((v) =>
        v === 0 ? 8 : Math.max(16, Math.round((Math.abs(v) / max) * 100)),
      );
      while (heights.length < 7) heights.unshift(8);
      return heights;
    };

    // 1. Bankroll movements + session results
    const bankrollVals = [
      ...this.bankrollTxs().slice(0, 7).reverse().map((t) => t.amount),
      ...(this.month()?.byDate ?? []).slice(-7).map((d) => d.profit),
    ].slice(-7);

    // 2. Finance net cash flow by date
    const finMap = new Map<string, number>();
    for (const r of this.recentFinance().slice().reverse()) {
      const cur = finMap.get(r.date) ?? 0;
      const delta =
        r.type === 'income' || r.type === 'savings' ? r.amount : -r.amount;
      finMap.set(r.date, cur + delta);
    }
    const cashFlowVals = [...finMap.values()];

    // 3. Business P&L by activity
    const bizVals = this.businessActs()
      .slice(0, 7)
      .reverse()
      .map((a) => (a.type === 'purchase' ? -a.amount : a.amount));

    // 4. Household & Transport combined daily costs
    const costMap = new Map<string, number>();
    for (const h of this.householdLogs()) {
      costMap.set(h.date, (costMap.get(h.date) ?? 0) + h.cost);
    }
    for (const t of this.transportLogs()) {
      costMap.set(t.date, (costMap.get(t.date) ?? 0) + t.cost);
    }
    const outflowVals = [...costMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);

    return {
      bankroll: to7Bars(bankrollVals),
      cashFlow: to7Bars(cashFlowVals),
      business: to7Bars(bizVals),
      outflow: to7Bars(outflowVals),
    };
  });

  /** Daily finance totals for the last 30 days, with linked module records counted once. */
  protected readonly pulseChart = computed(() => {
    type DailyTotals = { income: number; expenses: number; savings: number };
    const byDate = new Map<string, DailyTotals>();
    const touch = (rawDate: string) => {
      const date = rawDate.slice(0, 10);
      if (!byDate.has(date)) byDate.set(date, { income: 0, expenses: 0, savings: 0 });
      return byDate.get(date)!;
    };

    for (const row of this.recentFinance()) {
      if (row.status === 'cancelled') continue;
      const day = touch(row.date);
      const amount = Number(row.amount) || 0;
      if (row.type === 'income') day.income += amount;
      else if (row.type === 'savings') day.savings += amount;
      else if (row.type === 'expense' || row.type === 'purchase' || row.type === 'bill') day.expenses += amount;
    }
    const linked = (module: string, entityId: string, transactionId?: string | null) =>
      this.recentFinance().some((row) => row.linkedModule === module &&
        (row.linkedEntityId === entityId || (!!transactionId && row.id === transactionId)));

    for (const activity of this.businessActs()) {
      if (linked('business', activity.id, activity.financeTransactionId)) continue;
      const day = touch(activity.date);
      if (activity.type === 'sale' || activity.type === 'payment_received') day.income += activity.amount;
      else if (activity.type === 'purchase') day.expenses += activity.amount;
    }
    for (const log of this.householdLogs()) {
      if (!linked('household', log.id, log.financeTransactionId) && log.cost > 0) touch(log.date).expenses += log.cost;
    }
    for (const log of this.transportLogs()) {
      if (!linked('transport', log.id, log.financeTransactionId) && log.cost > 0) touch(log.date).expenses += log.cost;
    }
    for (const day of this.month()?.byDate ?? []) {
      const row = touch(day.date);
      if (day.profit >= 0) row.income += day.profit;
      else row.expenses += Math.abs(day.profit);
    }

    const labels = Array.from({ length: 30 }, (_, index) => localDay(index - 29));
    const income = labels.map((date) => byDate.get(date)?.income ?? 0);
    const expenses = labels.map((date) => byDate.get(date)?.expenses ?? 0);
    const savings = labels.map((date) => byDate.get(date)?.savings ?? 0);
    const net = income.map((value, index) => value - expenses[index] - savings[index]);
    const totals = {
      income: income.reduce((sum, value) => sum + value, 0),
      expenses: expenses.reduce((sum, value) => sum + value, 0),
      savings: savings.reduce((sum, value) => sum + value, 0),
    };
    const maxDailyAmount = Math.max(0, ...income, ...expenses, ...savings, ...net);
    const axisStep = Math.max(100_000, Math.ceil(maxDailyAmount / 3 / 100_000) * 100_000);
    const locale = this.language.language() === 'sw' ? 'sw-KE' : 'en-GB';
    const dateLabel = (date: string) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(`${date}T00:00:00`));
    const axisDateLabel = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
    return {
      hasData: income.some((value, index) => value !== 0 || expenses[index] !== 0 || savings[index] !== 0),
      totals: { ...totals, net: totals.income - totals.expenses - totals.savings },
      data: {
        labels,
        datasets: [
          { type: 'bar', label: locale === 'sw-KE' ? 'Mapato' : 'Income', data: income, backgroundColor: 'rgba(37, 99, 235, .76)', borderRadius: 4, borderSkipped: false, maxBarThickness: 12 },
          { type: 'bar', label: locale === 'sw-KE' ? 'Matumizi' : 'Expenses', data: expenses, backgroundColor: 'rgba(244, 63, 94, .72)', borderRadius: 4, borderSkipped: false, maxBarThickness: 12 },
          { type: 'bar', label: locale === 'sw-KE' ? 'Akiba' : 'Savings', data: savings, backgroundColor: 'rgba(14, 165, 233, .7)', borderRadius: 4, borderSkipped: false, maxBarThickness: 12 },
          { type: 'line', label: locale === 'sw-KE' ? 'Salio halisi' : 'Net cash flow', data: net, borderColor: '#7c3aed', backgroundColor: 'rgba(124, 58, 237, .12)', borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 4, tension: .32, fill: false, order: 0 },
        ],
      },
      options: {
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0f172a', padding: 12, cornerRadius: 10,
            callbacks: {
              title: (items: { dataIndex: number }[]) => dateLabel(labels[items[0].dataIndex]),
              label: (item: { dataset: { label?: string }; parsed: { y: number } }) => `${item.dataset.label}: ${money(item.parsed.y)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false }, border: { display: false },
            ticks: { color: '#94a3b8', autoSkip: false, maxRotation: 90, minRotation: 90, padding: 6, font: { size: 9 }, callback: (value: string | number) => axisDateLabel(labels[Number(value)]) },
          },
          y: {
            beginAtZero: true, grid: { color: 'rgba(148, 163, 184, .16)' }, border: { display: false, dash: [4, 4] },
            ticks: {
              color: '#94a3b8', maxTicksLimit: 5, stepSize: axisStep, padding: 10,
              callback: (value: string | number) => {
                const thousands = Number(value) / 1000;
                return `${thousands.toLocaleString('en-US', { maximumFractionDigits: 1 })}K`;
              },
            },
          },
        },
      },
    };
  });

  /** Dynamic sparkline built from the last 7 days of combined transaction activity. */
  protected readonly sparkline = computed(() => {
    const dayCounts = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      dayCounts.set(localDay(-i), 0);
    }
    const bump = (date: string) => {
      if (dayCounts.has(date)) {
        dayCounts.set(date, (dayCounts.get(date) ?? 0) + 1);
      }
    };
    this.recentFinance().forEach((r) => bump(r.date));
    this.bankrollTxs().forEach((t) => bump(t.date));
    this.householdLogs().forEach((h) => bump(h.date));
    this.transportLogs().forEach((t) => bump(t.date));
    this.businessActs().forEach((b) => bump(b.date));

    const vals = [...dayCounts.values()];
    const max = Math.max(1, ...vals);
    const w = 260;
    const h = 90;
    const pad = 12;
    const pts = vals.map((v, i) => ({
      x: pad + (i / (vals.length - 1)) * (w - pad * 2),
      y: h - pad - (v / max) * (h - pad * 2),
    }));
    return {
      points: pts,
      path: pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '),
    };
  });

  constructor() {
    const fail = (e: unknown) => this.error.set(errorText(e, 'Some figures could not be loaded.'));
    this.sessions.daily(localDay()).subscribe({ next: (v) => this.today.set(v), error: fail });
    this.sessions.range(localDay(-29), localDay()).subscribe({ next: (v) => this.month.set(v), error: fail });
    this.bankroll.balance().subscribe({ next: (v) => this.balance.set(v), error: fail });
    this.bankroll.list().subscribe({ next: (v) => this.bankrollTxs.set(v) });
    this.sessions.list().subscribe({ next: (v) => this.recent.set(v.slice(0, 5)), error: fail });
    this.life.overview(localDay(-29), localDay()).subscribe({ next: (v) => this.overview.set(v) });
    this.life.listFinance().subscribe({ next: (v) => this.recentFinance.set(v) });
    this.life.listHouseholdLogs().subscribe({ next: (v) => this.householdLogs.set(v) });
    this.life.listTransport().subscribe({ next: (v) => this.transportLogs.set(v) });
    this.life.listBusinessActivities().subscribe({ next: (v) => this.businessActs.set(v) });
    this.life.listHouseholdItems().subscribe({
      next: (items) => this.lowStock.set(items.filter((i) => i.status !== 'in_stock').slice(0, 4)),
    });
    this.life.listGoals().subscribe({ next: (g) => this.goals.set(g) });
  }
}
