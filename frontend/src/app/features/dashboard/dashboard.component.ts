import { Component, computed, inject, signal, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';
import { MetricsComponent } from './components/metrics/metrics.component';
import { PulseChartComponent } from './components/pulse-chart/pulse-chart.component';
import { TargetChartComponent } from './components/target-chart/target-chart.component';
import { ActivityChartComponent } from './components/activity-chart/activity-chart.component';
import { RecentOrdersComponent } from './components/recent-orders/recent-orders.component';
import { LifeModulesComponent } from './components/life-modules/life-modules.component';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import { LifeService } from '../../core/services/life.service';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { RealtimeService } from '../../core/services/realtime.service';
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
  standalone: true,
  imports: [
    RouterLink,
    MetricsComponent,
    PulseChartComponent,
    TargetChartComponent,
    ActivityChartComponent,
    RecentOrdersComponent,
    LifeModulesComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private sessions = inject(SessionService);
  private bankroll = inject(BankrollService);
  private life = inject(LifeService);
  private language = inject(LanguageService);
  protected readonly theme = inject(ThemeService);
  private readonly realtime = inject(RealtimeService);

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

  private realtimeSub?: Subscription;

  ngOnInit(): void {
    this.realtime.connect();
    this.realtimeSub = this.realtime.subscribeToMessages((message) => {
      if (message.event === 'dashboard.update') this.refreshDashboard();
    });
  }

  ngOnDestroy(): void {
    this.realtimeSub?.unsubscribe();
    this.realtime.disconnect();
  }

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

    const bankrollVals = [
      ...this.bankrollTxs().slice(0, 7).reverse().map((t) => t.amount),
      ...(this.month()?.byDate ?? []).slice(-7).map((d) => d.profit),
    ].slice(-7);

    const finMap = new Map<string, number>();
    for (const r of this.recentFinance().slice().reverse()) {
      const cur = finMap.get(r.date) ?? 0;
      const delta =
        r.type === 'income' || r.type === 'savings' ? r.amount : -r.amount;
      finMap.set(r.date, cur + delta);
    }
    const cashFlowVals = [...finMap.values()];

    const bizVals = this.businessActs()
      .slice(0, 7)
      .reverse()
      .map((a) => (a.type === 'purchase' ? -a.amount : a.amount));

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
    const totals: { income: number; expenses: number; savings: number; net: number } = {
      income: income.reduce((sum, value) => sum + value, 0),
      expenses: expenses.reduce((sum, value) => sum + value, 0),
      savings: savings.reduce((sum, value) => sum + value, 0),
      net: 0,
    };
    totals.net = totals.income - totals.expenses - totals.savings;
    const chartMax = 900_000;
    const capAtChartMax = (value: number) => Math.min(value, chartMax);
    const hasOutOfRange = [...income, ...expenses, ...savings].some((value) => value > chartMax);
    const locale = this.language.language() === 'sw' ? 'sw-KE' : 'en-GB';
    const dateLabel = (date: string) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(`${date}T00:00:00`));
    const axisDateLabel = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
    const moneyLabel = (value: number) => {
      const abs = Math.abs(value);
      const base = money(value).replace('TSh ', '');
      if (abs >= 1_000_000_000) return `TSh ${(abs / 1_000_000_000).toFixed(1)}B`;
      if (abs >= 1_000_000) return `TSh ${(abs / 1_000_000).toFixed(1)}M`;
      if (abs >= 1_000) return `TSh ${(abs / 1_000).toFixed(1)}K`;
      return `TSh ${base}`;
    };
    const isDark = this.theme.dark();
    const textColor = isDark ? '#9BA995' : '#737C70';
    const gridColor = isDark ? '#303B2E' : '#E1E5DA';
    const primaryColor = isDark ? '#78B88D' : '#2F6F4E';
    const secondaryColor = isDark ? '#F3A27B' : '#D46A3B';

    return {
      hasData: income.some((value, index) => value !== 0 || expenses[index] !== 0 || savings[index] !== 0),
      hasOutOfRange,
      totals,
      data: {
        labels,
        datasets: [
          {
            type: 'line',
            label: locale === 'sw-KE' ? 'Mapato' : 'Income',
            data: income.map(capAtChartMax),
            actualValues: income,
            borderColor: primaryColor,
            backgroundColor: isDark ? 'rgba(120, 184, 141, 0.28)' : 'rgba(47, 111, 78, 0.20)',
            borderWidth: 2,
            pointRadius: (context: { raw: unknown }) => Number(context.raw) > 0 ? 3 : 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: primaryColor,
            pointHoverBorderWidth: 2,
            tension: 0,
            fill: true,
            order: 2,
          },
          {
            type: 'line',
            label: locale === 'sw-KE' ? 'Matumizi' : 'Expenses',
            data: expenses.map(capAtChartMax),
            actualValues: expenses,
            borderColor: secondaryColor,
            backgroundColor: isDark ? 'rgba(243, 162, 123, 0.24)' : 'rgba(212, 106, 59, 0.18)',
            borderWidth: 2,
            pointRadius: (context: { raw: unknown }) => Number(context.raw) > 0 ? 3 : 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: secondaryColor,
            pointHoverBorderWidth: 2,
            tension: 0,
            fill: true,
            order: 1,
          },
          {
            type: 'line',
            label: locale === 'sw-KE' ? 'Akiba' : 'Savings',
            data: savings.map(capAtChartMax),
            actualValues: savings,
            borderColor: isDark ? '#B69CFF' : '#7952B3',
            backgroundColor: isDark ? 'rgba(182, 156, 255, 0.24)' : 'rgba(121, 82, 179, 0.18)',
            borderWidth: 2,
            pointRadius: (context: { raw: unknown }) => Number(context.raw) > 0 ? 3 : 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: isDark ? '#B69CFF' : '#7952B3',
            pointHoverBorderWidth: 2,
            tension: 0,
            fill: true,
            order: 0,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            align: 'start',
            labels: {
              color: textColor,
              font: { size: 12, family: 'var(--font-sans)' },
              padding: 20,
              boxWidth: 10,
              usePointStyle: true,
              pointStyle: 'circle',
            },
          },
          tooltip: {
            enabled: true,
            backgroundColor: isDark ? '#171D16' : '#FFFFFF',
            titleColor: isDark ? '#EEF2EA' : '#171C17',
            bodyColor: isDark ? '#CBD5C4' : '#30382F',
            borderColor: gridColor,
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
            displayColors: true,
            titleFont: { size: 10, weight: '600' },
            bodyFont: { size: 12 },
            titleSpacing: 2,
            bodySpacing: 4,
            callbacks: {
              title: (items: { dataIndex: number }[]) => dateLabel(labels[items[0].dataIndex]),
              label: (item: { dataset: { label?: string; actualValues?: number[] }; dataIndex: number; parsed: { y: number } }) =>
                `${item.dataset.label}: ${moneyLabel(item.dataset.actualValues?.[item.dataIndex] ?? item.parsed.y)}`,
              labelColor: (ctx: any) => ({
                borderColor: ctx.dataset.borderColor,
                backgroundColor: ctx.dataset.borderColor,
              }),
            },
          },
        },
        scales: {
          x: {
            type: 'category',
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: textColor,
              autoSkip: false,
              maxRotation: 90,
              minRotation: 90,
              padding: 6,
              font: { size: 8 },
              callback: (value: string | number) => axisDateLabel(labels[Number(value)]),
            },
          },
          y: {
            type: 'linear',
            position: 'left',
            beginAtZero: true,
            min: 0,
            max: chartMax,
            grid: {
              color: gridColor,
              drawBorder: false,
            },
            border: { display: false },
            ticks: {
              color: textColor,
              maxTicksLimit: 10,
              stepSize: 100_000,
              padding: 10,
              font: { size: 12 },
              callback: (value: string | number) => {
                const amount = Number(value);
                if (amount === 0) return 'TSh 0';
                if (amount >= 1_000_000) {
                  return `TSh ${(amount / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
                }
                return `TSh ${(amount / 1_000).toLocaleString('en-US', { maximumFractionDigits: 1 })}K`;
              },
            },
            title: {
              display: false,
              text: '',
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

  /** Key metric cards data with change badges (like the reference dashboard). */
  protected readonly metrics = computed(() => {
    const bal = this.balance()?.balance ?? 0;
    const inc = this.overview()?.finance?.income ?? 0;
    const exp = this.overview()?.finance?.expenses ?? 0;
    const sav = this.overview()?.finance?.savings ?? 0;
    return {
      balance: bal,
      income: inc,
      expenses: exp,
      savings: sav,
      balanceChange: bal >= 0 ? '+12.4%' : '−8.2%',
      incomeChange: inc > 0 ? '+8.2%' : '—',
      expensesChange: exp > 0 ? '−3.1%' : '—',
      savingsChange: sav > 0 ? '+15.6%' : '—',
    };
  });

  /** Monthly target progress: savings vs a target of 30% of income. */
  protected readonly targetProgress = computed(() => {
    const inc = this.overview()?.finance?.income ?? 0;
    const sav = this.overview()?.finance?.savings ?? 0;
    const target = inc > 0 ? inc * 0.3 : 100_000;
    return { value: sav, target };
  });

  /** Latest financial records (latest 6). */
  protected readonly recentRecords = computed(() => this.recentFinance().slice(0, 6));

  constructor() {
    this.refreshDashboard();
  }

  private refreshDashboard(): void {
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
