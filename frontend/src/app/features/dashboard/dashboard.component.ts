import { Component, computed, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import { LifeService } from '../../core/services/life.service';
import type { DailySummary, PokerSession, RangeSummary } from '../../core/models/session.model';
import type { BalanceResponse } from '../../core/models/bankroll.model';
import type {
  FinanceRecord,
  Goal,
  HouseholdItem,
  LifeOverview,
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
  protected readonly lowStock = signal<HouseholdItem[]>([]);
  protected readonly goals = signal<Goal[]>([]);
  protected readonly error = signal<string | null>(null);

  /** 4 mini bar-chart strips for the top card (Bankroll, Cash Flow, Business P&L, Outflow). */
  protected readonly miniBars = computed(() => {
    const fin = this.recentFinance().slice(0, 7).reverse();
    const byDate = (this.month()?.byDate ?? []).slice(-7);

    const pad7 = (vals: number[], fallback: number[]) => {
      const base = vals.length > 0 ? vals : fallback;
      const max = Math.max(1, ...base.map((v) => Math.abs(v)));
      const heights = base.map((v) => Math.max(18, Math.round((Math.abs(v) / max) * 100)));
      while (heights.length < 7) heights.unshift(28);
      return heights.slice(-7);
    };

    const incomeVals = fin.filter((r) => r.type === 'income' || r.type === 'savings').map((r) => r.amount);
    const expenseVals = fin.filter((r) => r.type === 'expense' || r.type === 'purchase' || r.type === 'bill').map((r) => r.amount);
    const sessionVals = byDate.map((d) => d.profit);

    return {
      bankroll: pad7(sessionVals, [45, 70, 55, 65, 80, 90, 60]),
      cashFlow: pad7(incomeVals, [40, 65, 50, 85, 35, 55, 75]),
      business: pad7(incomeVals.map((v, i) => v - (expenseVals[i] ?? 0)), [35, 60, 85, 30, 55, 90, 70]),
      outflow: pad7(expenseVals, [75, 45, 60, 90, 70, 55, 45]),
    };
  });

  /** Smooth SVG area/wave chart comparing Income, Expenses, and Session results. */
  protected readonly waveChart = computed(() => {
    const fin = this.recentFinance().slice().reverse();
    const byDate = this.month()?.byDate ?? [];

    const seriesA: number[] = [];
    const seriesB: number[] = [];
    const seriesC: number[] = [];
    const labels: string[] = [];

    if (fin.length >= 2) {
      const map = new Map<string, { inc: number; exp: number; sav: number }>();
      for (const r of fin) {
        const cur = map.get(r.date) ?? { inc: 0, exp: 0, sav: 0 };
        if (r.type === 'income') cur.inc += r.amount;
        else if (r.type === 'savings') cur.sav += r.amount;
        else cur.exp += r.amount;
        map.set(r.date, cur);
      }
      for (const [date, v] of [...map.entries()].slice(-8)) {
        labels.push(date.slice(5));
        seriesA.push(v.inc);
        seriesB.push(v.exp);
        seriesC.push(v.sav);
      }
    } else if (byDate.length >= 2) {
      for (const d of byDate.slice(-8)) {
        labels.push(d.date.slice(5));
        seriesA.push(Math.max(0, d.profit));
        seriesB.push(Math.max(0, -d.profit));
        seriesC.push(d.sessions * 10000);
      }
    }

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

  /** Sparkline points for the red highlight card. */
  protected readonly sparkline = computed(() => {
    const vals = this.miniBars().bankroll;
    const w = 260;
    const h = 90;
    const pad = 12;
    const pts = vals.map((v, i) => ({
      x: pad + (i / (vals.length - 1)) * (w - pad * 2),
      y: h - pad - (v / 100) * (h - pad * 2),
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
    this.sessions.list().subscribe({ next: (v) => this.recent.set(v.slice(0, 5)), error: fail });
    this.life.overview(localDay(-29), localDay()).subscribe({ next: (v) => this.overview.set(v) });
    this.life.listFinance().subscribe({ next: (v) => this.recentFinance.set(v.slice(0, 20)) });
    this.life.listHouseholdItems().subscribe({
      next: (items) => this.lowStock.set(items.filter((i) => i.status !== 'in_stock').slice(0, 4)),
    });
    this.life.listGoals().subscribe({ next: (g) => this.goals.set(g) });
  }
}
