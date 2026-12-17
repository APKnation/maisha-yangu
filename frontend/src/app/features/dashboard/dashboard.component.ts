import { Component, computed, inject, signal, effect } from '@angular/core';
import { AsyncPipe, DatePipe } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import { LifeService } from '../../core/services/life.service';
import { ChartComponent } from '../../shared/chart/chart.component';
import type { DailySummary, PokerSession, RangeSummary } from '../../core/models/session.model';
import type { BalanceResponse } from '../../core/models/bankroll.model';
import type {
  FinanceRecord,
  Goal,
  HouseholdItem,
  LifeOverview,
} from '../../core/models/life.model';
import { MOODS, errorText, localDay, money, tone } from '../../core/util/format';

type LoadingKey = 'today' | 'month' | 'balance' | 'recent' | 'overview' | 'finance' | 'household' | 'goals';

interface DomainHealth {
  label: string;
  score: number; // 0-100
  color: 'brand' | 'success' | 'warning' | 'error' | 'info';
  route: string;
}

interface QuickAction {
  label: string;
  hint: string;
  color: 'brand' | 'success' | 'warning' | 'error' | 'info';
  route: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [AsyncPipe, DatePipe, RouterLink, ChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private sessions = inject(SessionService);
  private bankroll = inject(BankrollService);
  private life = inject(LifeService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /* ---------------------------------------------------------------- */
  /*  Loading / error state                                           */
  /* ---------------------------------------------------------------- */
  protected readonly user = this.auth.currentUser$;
  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly moods = MOODS;
  protected readonly now = new Date();
  protected readonly Math = Math;

  protected readonly loading = signal<Record<LoadingKey, boolean>>({
    today: false, month: false, balance: false, recent: false,
    overview: false, finance: false, household: false, goals: false,
  });

  protected readonly initialLoading = signal(true);
  protected readonly loadedOnce = signal(false);
  protected readonly error = signal<string | null>(null);

  /* ---------------------------------------------------------------- */
  /*  Data signals                                                    */
  /* ---------------------------------------------------------------- */
  protected readonly today = signal<DailySummary | null>(null);
  protected readonly month = signal<RangeSummary | null>(null);
  protected readonly balance = signal<BalanceResponse | null>(null);
  protected readonly overview = signal<LifeOverview | null>(null);
  protected readonly recent = signal<PokerSession[]>([]);
  protected readonly recentFinance = signal<FinanceRecord[]>([]);
  protected readonly lowStock = signal<HouseholdItem[]>([]);
  protected readonly goals = signal<Goal[]>([]);

  /* ---------------------------------------------------------------- */
  /*  Derived values                                                  */
  /* ---------------------------------------------------------------- */

  protected readonly greeting = computed(() => {
    const h = this.now.getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    if (h < 21) return 'Good evening';
    return 'Good night';
  });

  protected readonly allLoaded = computed(() => {
    const l = this.loading();
    return !Object.values(l).some(Boolean);
  });

  protected readonly hasContent = computed(() =>
    Boolean(this.today() || this.month() || this.balance() || this.overview() || this.recent().length > 0 || this.goals().length > 0)
  );

  protected readonly isEmpty = computed(() =>
    this.loadedOnce() && !this.initialLoading() && !this.hasContent() && !this.error()
  );

  protected readonly goalRing = computed(() => {
    const list = this.goals();
    const total = list.length;
    const achieved = list.filter((g) => g.status === 'achieved').length;
    const active = list.filter((g) => g.status === 'active').length;
    const other = Math.max(0, total - achieved - active);
    const pct = total > 0 ? Math.round((achieved / total) * 100) : 0;
    return { total, achieved, active, other, pct };
  });

  /* ---------------------------------------------------------------- */
  /*  Chart data — meaningful, labeled, bounded                       */
  /* ---------------------------------------------------------------- */

  /** 30-day grouped bar: money in vs money out per day */
  protected readonly trendChartData = computed(() => {
    const fin = this.recentFinance().slice().reverse();
    const byDate = this.month()?.byDate ?? [];

    const labels: string[] = [];
    const moneyIn: number[] = [];
    const moneyOut: number[] = [];

    if (fin.length >= 2) {
      const map = new Map<string, { inAmt: number; outAmt: number }>();
      for (const r of fin) {
        const cur = map.get(r.date) ?? { inAmt: 0, outAmt: 0 };
        if (r.type === 'income' || r.type === 'savings') cur.inAmt += r.amount;
        else if (r.type === 'expense' || r.type === 'purchase' || r.type === 'bill') cur.outAmt += r.amount;
        map.set(r.date, cur);
      }
      for (const [date, v] of [...map.entries()].slice(-8)) {
        labels.push(date.slice(5));
        moneyIn.push(v.inAmt);
        moneyOut.push(v.outAmt);
      }
    } else if (byDate.length >= 2) {
      for (const d of byDate.slice(-8)) {
        labels.push(d.date.slice(5));
        moneyIn.push(Math.max(0, d.profit));
        moneyOut.push(Math.max(0, -d.profit));
      }
    }

    return {
      labels,
      datasets: [
        {
          label: 'Money in',
          data: moneyIn,
          backgroundColor: '#08872b',
          borderRadius: 6,
          barThickness: 'flex',
          maxBarThickness: 22,
        },
        {
          label: 'Money out',
          data: moneyOut,
          backgroundColor: '#b42318',
          borderRadius: 6,
          barThickness: 'flex',
          maxBarThickness: 22,
        },
      ],
    };
  });

  protected readonly trendChartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 600, easing: 'easeInOutQuart' },
    plugins: {
      legend: { position: 'bottom' as const, labels: { font: { size: 11, weight: '600' }, padding: 16 } },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        titleFont: { size: 11 },
        bodyFont: { size: 12 },
        padding: 8,
        displayColors: false,
        callbacks: {
          label: (ctx: any) => {
            const v = ctx.parsed.y ?? 0;
            return `${ctx.dataset.label}: TSh ${v.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#58635b' } },
      y: {
        beginAtZero: true,
        grid: { color: '#e4e7e5' },
        ticks: { font: { size: 10 }, color: '#58635b', callback: (v: any) => `TSh ${v}` },
      },
    },
  }));

  /** Doughnut: goals completion */
  protected readonly goalsChartData = computed(() => {
    const g = this.goalRing();
    if (g.total === 0) return { labels: [], datasets: [] };
    return {
      labels: ['Achieved', 'Active', 'Paused / Other'],
      datasets: [
        {
          data: [g.achieved, g.active, g.other],
          backgroundColor: ['#08872b', '#b45309', '#b42318'],
          borderWidth: 0,
          hoverOffset: 16,
        },
      ],
    };
  });

  protected readonly goalsChartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '78%',
    animation: { duration: 700, easing: 'easeInOutQuart' },
    plugins: {
      legend: { position: 'bottom' as const, labels: { font: { size: 11, weight: '600' }, padding: 12 } },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#fff',
        bodyColor: '#fff',
        titleFont: { size: 11 },
        bodyFont: { size: 12 },
        padding: 8,
        displayColors: false,
        callbacks: {
          label: (ctx: any) => {
            const total = (ctx.chart.data.datasets[0].data as number[]).reduce((a, b) => a + b, 0);
            const val = ctx.parsed as number;
            const pct = total > 0 ? Math.round((val / total) * 100) : 0;
            return `${ctx.label}: ${val} (${pct}%)`;
          },
        },
      },
    },
  }));

  /** Horizontal bar: domain health scores (0-100) */
  protected readonly domainChartData = computed(() => {
    const o = this.overview();
    const g = this.goalRing();
    if (!o) return { labels: [], datasets: [] };

    const bankrollScore = o.finance?.netCashFlow! >= 0 ? 80 : 35;
    const cashScore = o.finance?.netCashFlow! >= 0 ? 70 : 30;
    const assetScore = Math.min(100, Math.round(((o.assets?.totalCurrentValue ?? 0) / 1000000) * 10)) || 50;
    const goalScore = g.pct;
    const healthScore = Math.min(100, Math.round((o.health?.workoutsCount ?? 0) * 12)) || 40;
    const businessScore = o.business?.netProfit! >= 0 ? 65 : 25;
    const learnScore = Math.min(100, Math.round((o.learning?.totalStudyMinutes ?? 0) / 12)) || 20;

    return {
      labels: ['Bankroll', 'Cash flow', 'Assets', 'Goals', 'Health', 'Business', 'Learning'],
      datasets: [
        {
          label: 'Health score',
          data: [bankrollScore, cashScore, assetScore, goalScore, healthScore, businessScore, learnScore],
          backgroundColor: ['#08872b', '#08872b', '#0055d5', '#08872b', '#08872b', '#b42318', '#b45309'],
          borderRadius: 6,
          barThickness: 24,
        },
      ],
    };
  });

  protected readonly domainChartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    animation: { duration: 700, easing: 'easeInOutQuart' },
    plugins: { legend: { display: false } },
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10 }, color: '#64748b', callback: (v: any) => `${v}%` },
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 12, weight: '600' }, color: '#000000' },
      },
    },
  }));

  /* ---------------------------------------------------------------- */
  /*  Domain health cards (meaningful labels)                         */
  /* ---------------------------------------------------------------- */
  protected readonly domainStats = computed<DomainHealth[]>(() => {
    const o = this.overview();
    const g = this.goalRing();
    if (!o) return [];

    return [
      {
        label: 'Bankroll',
        score: o.finance?.netCashFlow! >= 0 ? 80 : 35,
        color: o.finance?.netCashFlow! >= 0 ? 'success' : 'error',
        route: '/bankroll',
      },
      {
        label: 'Cash flow',
        score: o.finance?.netCashFlow! >= 0 ? 70 : 30,
        color: o.finance?.netCashFlow! >= 0 ? 'success' : 'error',
        route: '/finance',
      },
      {
        label: 'Assets',
        score: Math.min(100, Math.round(((o.assets?.totalCurrentValue ?? 0) / 1000000) * 10)) || 50,
        color: 'info',
        route: '/assets',
      },
      {
        label: 'Goals',
        score: g.pct,
        color: g.pct >= 70 ? 'success' : g.pct >= 40 ? 'warning' : 'error',
        route: '/goals',
      },
      {
        label: 'Health',
        score: Math.min(100, Math.round((o.health?.workoutsCount ?? 0) * 12)) || 40,
        color: 'success',
        route: '/health',
      },
      {
        label: 'Business',
        score: o.business?.netProfit! >= 0 ? 65 : 25,
        color: o.business?.netProfit! >= 0 ? 'success' : 'error',
        route: '/business',
      },
    ];
  });

  protected readonly quickActions = computed<QuickAction[]>(() => [
    { label: 'Log a session', hint: 'Poker / cash game', color: 'brand', route: '/sessions' },
    { label: 'Add finance', hint: 'Income · expense · bill', color: 'success', route: '/finance' },
    { label: 'Check household', hint: 'Low stock · inventory', color: 'warning', route: '/household' },
    { label: 'Log health', hint: 'Workout · water · sleep', color: 'info', route: '/health' },
  ]);

  /* ---------------------------------------------------------------- */
  /*  Lifecycle                                                       */
  /* ---------------------------------------------------------------- */
  constructor() {
    const fail = (e: unknown) => this.error.set(errorText(e, 'Some figures could not be loaded.'));
    this.loadAll(fail);
  }

  loadAll(fail?: (e: unknown) => void) {
    this.error.set(null);
    this.initialLoading.set(true);

    const setLoading = (key: LoadingKey, value: boolean) => {
      this.loading.update((s) => ({ ...s, [key]: value }));
    };

    const onError = fail ?? ((e: unknown) => this.error.set(errorText(e, 'Some figures could not be loaded.')));

    effect(() => {
      this.loading();
      this.initialLoading();
      this.loadedOnce();
    }, { allowSignalWrites: true });

    const done = (key: LoadingKey) => {
      setLoading(key, false);
      this.markLoaded();
    };

    setLoading('today', true);
    this.sessions.daily(localDay()).subscribe({ next: (v) => { this.today.set(v); done('today'); }, error: (e) => { onError(e); setLoading('today', false); } });

    setLoading('month', true);
    this.sessions.range(localDay(-29), localDay()).subscribe({ next: (v) => { this.month.set(v); done('month'); }, error: (e) => { onError(e); setLoading('month', false); } });

    setLoading('balance', true);
    this.bankroll.balance().subscribe({ next: (v) => { this.balance.set(v); done('balance'); }, error: (e) => { onError(e); setLoading('balance', false); } });

    setLoading('recent', true);
    this.sessions.list().subscribe({ next: (v) => { this.recent.set(v.slice(0, 5)); done('recent'); }, error: (e) => { onError(e); setLoading('recent', false); } });

    setLoading('overview', true);
    this.life.overview(localDay(-29), localDay()).subscribe({ next: (v) => { this.overview.set(v); done('overview'); }, error: (e) => { onError(e); setLoading('overview', false); } });

    setLoading('finance', true);
    this.life.listFinance().subscribe({ next: (v) => { this.recentFinance.set(v.slice(0, 20)); done('finance'); }, error: (e) => { onError(e); setLoading('finance', false); } });

    setLoading('household', true);
    this.life.listHouseholdItems().subscribe({
      next: (items) => { this.lowStock.set(items.filter((i) => i.status !== 'in_stock').slice(0, 4)); done('household'); },
      error: (e) => { onError(e); setLoading('household', false); },
    });

    setLoading('goals', true);
    this.life.listGoals().subscribe({ next: (g) => { this.goals.set(g); done('goals'); }, error: (e) => { onError(e); setLoading('goals', false); } });
  }

  private markLoaded() {
    this.loadedOnce.set(true);
    if (this.allLoaded() && !this.error()) {
      this.initialLoading.set(false);
    }
  }

  retry() {
    const fail = (e: unknown) => this.error.set(errorText(e, 'Some figures could not be loaded.'));
    this.loadAll(fail);
  }

  navigate(path: string) {
    this.router.navigateByUrl(path);
  }
}
