import { Component, computed, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import { LifeService } from '../../core/services/life.service';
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
  imports: [AsyncPipe, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private sessions = inject(SessionService);
  private bankroll = inject(BankrollService);
  private life = inject(LifeService);

  protected readonly user = inject(AuthService).currentUser$;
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

  /** Dynamic SVG wave chart combining Finance, Bankroll, Business, Household, and Transport by date. */
  protected readonly waveChart = computed(() => {
    const map = new Map<string, { inc: number; exp: number; sav: number }>();
    const touch = (date: string) => {
      if (!map.has(date)) map.set(date, { inc: 0, exp: 0, sav: 0 });
      return map.get(date)!;
    };

    for (const r of this.recentFinance()) {
      const row = touch(r.date);
      if (r.type === 'income') row.inc += r.amount;
      else if (r.type === 'savings') row.sav += r.amount;
      else row.exp += r.amount;
    }
    for (const t of this.bankrollTxs()) {
      const row = touch(t.date);
      if (t.type === 'deposit') row.inc += t.amount;
      else row.exp += t.amount;
    }
    for (const b of this.businessActs()) {
      const row = touch(b.date);
      if (b.type === 'sale' || b.type === 'payment_received') row.inc += b.amount;
      else if (b.type === 'purchase') row.exp += b.amount;
    }
    for (const h of this.householdLogs()) {
      if (h.cost > 0) touch(h.date).exp += h.cost;
    }
    for (const tr of this.transportLogs()) {
      if (tr.cost > 0) touch(tr.date).exp += tr.cost;
    }
    for (const d of this.month()?.byDate ?? []) {
      const row = touch(d.date);
      if (d.profit >= 0) row.inc += d.profit;
      else row.exp += Math.abs(d.profit);
    }

    const sorted = [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-10);

    const labels = sorted.map(([date]) => date.slice(5));
    const seriesA = sorted.map(([, v]) => v.inc);
    const seriesB = sorted.map(([, v]) => v.exp);
    const seriesC = sorted.map(([, v]) => v.sav);

    const w = 560;
    const h = 165;
    const padX = 16;
    const padY = 14;
    const maxVal = Math.max(1, ...seriesA, ...seriesB, ...seriesC);

    const buildArea = (vals: number[]) => {
      if (vals.length < 2) return { line: '', area: '' };
      const pts = vals.map((v, i) => ({
        x: padX + (i / (vals.length - 1)) * (w - padX * 2),
        y: h - padY - (v / maxVal) * (h - padY * 2),
      }));
      let line = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const cx = ((prev.x + curr.x) / 2).toFixed(1);
        line += ` C ${cx} ${prev.y.toFixed(1)}, ${cx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
      }
      const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`;
      return { line, area };
    };

    return {
      hasData: labels.length >= 2,
      labels,
      a: buildArea(seriesA),
      b: buildArea(seriesB),
      c: buildArea(seriesC),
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
