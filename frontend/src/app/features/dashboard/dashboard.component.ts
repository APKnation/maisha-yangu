import { Component, computed, inject, signal, effect } from '@angular/core';
import { AsyncPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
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

/* ---------------------------------------------------------------- */
/*  Small value objects used by the template                        */
/* ---------------------------------------------------------------- */
interface DomainStat {
  label: string;
  value: string;
  sub: string;
  color: 'brand' | 'success' | 'warning' | 'error' | 'info';
  icon: string;
  route: string;
}

interface QuickAction {
  label: string;
  hint: string;
  icon: string;
  color: 'brand' | 'success' | 'warning' | 'error' | 'info';
  route: string;
}

type LoadingKey = keyof {
  today: boolean;
  month: boolean;
  balance: boolean;
  recent: boolean;
  overview: boolean;
  finance: boolean;
  household: boolean;
  goals: boolean;
};

@Component({
  selector: 'app-dashboard',
  imports: [AsyncPipe, DatePipe, RouterLink, ChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private sessions = inject(SessionService);
  private bankroll = inject(BankrollService);
  private life = inject(LifeService);
  private readonly auth = inject(AuthService);

  /* ---------------------------------------------------------------- */
  /*  Loading / error state                                           */
  /* ---------------------------------------------------------------- */
  protected readonly user = this.auth.currentUser$;
  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly moods = MOODS;
  protected readonly now = new Date();
  protected readonly Math = Math;

  /** Individual request in-flight flags */
  protected readonly loading = signal({
    today: false,
    month: false,
    balance: false,
    recent: false,
    overview: false,
    finance: false,
    household: false,
    goals: false,
  } as const);

  /** True while the very first load is still in flight */
  protected readonly initialLoading = signal(true);
  /** True once at least one successful load has completed */
  protected readonly loadedOnce = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly retryCount = signal(0);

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

  /** Time-of-day greeting */
  protected readonly greeting = computed(() => {
    const h = this.now.getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    if (h < 21) return 'Good evening';
    return 'Good night';
  });

  /** Are all initial requests done? */
  protected readonly allLoaded = computed(() => {
    const l = this.loading();
    return !l.today && !l.month && !l.balance && !l.recent && !l.overview && !l.finance && !l.household && !l.goals;
  });

  /** Is there meaningful data to show (or did we already fail gracefully)? */
  protected readonly hasContent = computed(() =>
    Boolean(this.today() || this.month() || this.balance() || this.overview() || this.recent().length > 0 || this.goals().length > 0)
  );

  /** Is the dashboard effectively empty after load? */
  protected readonly isEmpty = computed(() =>
    this.loadedOnce() &&
    !this.initialLoading() &&
    !this.hasContent() &&
    !this.error()
  );

  /** Donut ring metrics for Goals & Daily Completion. */
  protected readonly goalRing = computed(() => {
    const list = this.goals();
    const total = list.length;
    const achieved = list.filter((g) => g.status === 'achieved').length;
    const active = list.filter((g) => g.status === 'active').length;
    const other = Math.max(0, total - achieved - active);
    const pct = total > 0 ? Math.round((achieved / total) * 100) : 0;
    const circumference = 2 * Math.PI * 52; // r = 52
    const achievedLen = total > 0 ? (achieved / total) * circumference : 0;
    const activeLen = total > 0 ? (active / total) * circumference : 0;
    const otherLen = total > 0 ? (other / total) * circumference : 0;
    return {
      total,
      achieved,
      active,
      other,
      pct,
      circumference,
      achievedLen,
      activeLen,
      otherLen,
      activeOffset: -achievedLen,
      otherOffset: -(achievedLen + activeLen),
    };
  });

  /** SVG dual-line trend chart built from 30-day poker results or finance records. */
  protected readonly trend = computed(() => {
    const fin = this.recentFinance().slice().reverse();
    const byDate = this.month()?.byDate ?? [];

    const pointsA: number[] = [];
    const pointsB: number[] = [];
    const labels: string[] = [];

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
        pointsA.push(v.inAmt);
        pointsB.push(v.outAmt);
      }
    } else if (byDate.length >= 2) {
      let running = 0;
      for (const d of byDate.slice(-8)) {
        running += d.profit;
        labels.push(d.date.slice(5));
        pointsA.push(Math.max(0, d.profit));
        pointsB.push(Math.max(0, running));
      }
    }

    const w = 520;
    const h = 150;
    const pad = 12;
    const maxVal = Math.max(1, ...pointsA, ...pointsB);
    const toPath = (vals: number[]) => {
      if (vals.length < 2) return '';
      return vals
        .map((v, i) => {
          const x = pad + (i / (vals.length - 1)) * (w - pad * 2);
          const y = h - pad - (v / maxVal) * (h - pad * 2);
          return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ');
    };

    return {
      hasData: labels.length >= 2,
      labels,
      pathA: toPath(pointsA),
      pathB: toPath(pointsB),
      maxVal,
      mode: fin.length >= 2 ? 'finance' : 'sessions',
    };
  });

  /** Domain health cards for the snapshot strip. */
  protected readonly domainStats = computed<DomainStat[]>(() => {
    const o = this.overview();
    const b = this.balance();
    const g = this.goalRing();
    if (!o) return [];

    return [
      {
        label: 'Bankroll',
        value: money(b?.balance ?? 0),
        sub: `30d net ${money(o.finance?.netCashFlow)}`,
        color: 'success',
        icon: 'M12 2c-0.74 0-1.479 0.146-2.196 0.421l-1.636 0.638 0.766 1.965-1.359 1.359L12 9.4l1.359 1.359-0.766 1.965 1.636-0.638C13.479 21.854 12.74 22 12 22s-1.479-0.146-2.196-0.421l-1.636-0.638-0.766-1.965 1.359-1.359L12 4.6l-1.359-1.359 0.766-1.965 1.636 0.638C13.479 2.146 12.74 2 12 2',
        route: '/bankroll',
      },
      {
        label: 'Cash flow',
        value: money(o.finance?.netCashFlow),
        sub: `Income ${money(o.finance?.income)}`,
        color: o.finance?.netCashFlow! >= 0 ? 'success' : 'error',
        icon: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
        route: '/finance',
      },
      {
        label: 'Assets',
        value: money(o.assets?.totalCurrentValue),
        sub: `${o.assets?.activeAssets ?? 0} active`,
        color: 'info',
        icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6',
        route: '/assets',
      },
      {
        label: 'Goals',
        value: `${g.pct}%`,
        sub: `${g.achieved} achieved · ${g.active} active`,
        color: 'brand',
        icon: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
        route: '/goals',
      },
      {
        label: 'Health',
        value: `${o.health?.workoutsCount ?? 0}`,
        sub: `${o.health?.waterIntakeLiters ?? 0}L water`,
        color: 'success',
        icon: 'M19 11l-7-7 7-7M5 19C5 19 2 4 2 4 2 4 6 12 6 12c0 5 3 7 3 7s-1 2-2 2-2-2-2-2',
        route: '/health',
      },
      {
        label: 'Business',
        value: money(o.business?.netProfit),
        sub: `${o.business?.ongoingProjects ?? 0} projects`,
        color: o.business?.netProfit! >= 0 ? 'success' : 'error',
        icon: 'M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-2.03-1.41-3.79-3.356-4.168M7 20v-2c0 2.03 1.41 3.79 3.356 4.168M5.356 14.143A3 3 0 0 1 12 18c0.794 0 1.53-0.241 2.143-0.629M7 10h10a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3z',
        route: '/business',
      },
      {
        label: 'Learning',
        value: `${o.learning?.totalStudyMinutes ?? 0} min`,
        sub: `${o.learning?.booksCompleted ?? 0} books`,
        color: 'warning',
        icon: 'M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.586L11 5z',
        route: '/learning',
      },
    ];
  });

  /** Quick action chips. */
  protected readonly quickActions = computed<QuickAction[]>(() => [
    {
      label: 'Log a session',
      hint: 'Poker / cash game',
      icon: 'M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-2.03-1.41-3.79-3.356-4.168M7 20v-2c0 2.03 1.41 3.79 3.356 4.168M5.356 14.143A3 3 0 0 1 12 18c0.794 0 1.53-0.241 2.143-0.629M7 10h10a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3z',
      color: 'brand',
      route: '/sessions',
    },
    {
      label: 'Add finance',
      hint: 'Income · expense · bill',
      icon: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
      color: 'success',
      route: '/finance',
    },
    {
      label: 'Check household',
      hint: 'Low stock · inventory',
      icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6',
      color: 'warning',
      route: '/household',
    },
    {
      label: 'Log health',
      hint: 'Workout · water · sleep',
      icon: 'M19 11l-7-7 7-7M5 19C5 19 2 4 2 4 2 4 6 12 6 12c0 5 3 7 3 7s-1 2-2 2-2-2-2-2',
      color: 'info',
      route: '/health',
    },
  ]);

  /* ---------------------------------------------------------------- */
  /*  Chart data for Chart.js                                         */
  /* ---------------------------------------------------------------- */

  /** 30-day bar chart: income (green) vs expenses (red) per day */
  protected readonly trendChartData = computed(() => {
    const fin = this.recentFinance().slice().reverse();
    const byDate = this.month()?.byDate ?? [];

    const labels: string[] = [];
    const income: number[] = [];
    const expenses: number[] = [];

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
        income.push(v.inAmt);
        expenses.push(v.outAmt);
      }
    } else if (byDate.length >= 2) {
      for (const d of byDate.slice(-8)) {
        labels.push(d.date.slice(5));
        income.push(Math.max(0, d.profit));
        expenses.push(Math.max(0, -d.profit));
      }
    }

    return {
      labels,
      datasets: [
        {
          label: 'Money coming in',
          data: income,
          backgroundColor: 'rgba(15, 118, 110, 0.8)',
          borderColor: '#0f766e',
          borderWidth: 0,
          borderRadius: 6,
          barThickness: 'flex',
          maxBarThickness: 24,
        },
        {
          label: 'Money going out',
          data: expenses,
          backgroundColor: 'rgba(180, 35, 24, 0.8)',
          borderColor: '#b42318',
          borderWidth: 0,
          borderRadius: 6,
          barThickness: 'flex',
          maxBarThickness: 24,
        },
      ],
    };
  });

  protected readonly trendChartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' as const, labels: { font: { size: 12 } } },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        callbacks: {
          label: (ctx: any) => {
            const val = ctx.parsed.y ?? 0;
            return `${ctx.dataset.label}: TSh ${val.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 }, color: '#616e7c' },
      },
      y: {
        beginAtZero: true,
        grid: { color: '#eef2f7' },
        ticks: { font: { size: 11 }, color: '#616e7c', callback: (v: any) => `TSh ${v}` },
      },
    },
  }));

  /** Doughnut chart: goals breakdown */
  protected readonly goalsChartData = computed(() => {
    const g = this.goalRing();
    if (g.total === 0) {
      return { labels: [], datasets: [] };
    }
    return {
      labels: ['Achieved', 'Active', 'Paused / Other'],
      datasets: [
        {
          data: [g.achieved, g.active, g.other],
          backgroundColor: ['#0f766e', '#f59e0b', '#e11d48'],
          borderWidth: 0,
          hoverOffset: 20,
        },
      ],
    };
  });

  protected readonly goalsChartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: { position: 'bottom' as const, labels: { font: { size: 12 } } },
      tooltip: {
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

  /** Domain bar chart: health score per domain */
  protected readonly domainChartData = computed(() => {
    const o = this.overview();
    const g = this.goalRing();
    if (!o) return { labels: [], datasets: [] };

    return {
      labels: ['Bankroll', 'Cash flow', 'Assets', 'Goals', 'Health', 'Business', 'Learning'],
      datasets: [
        {
          label: 'Health score',
          data: [
            o.finance?.netCashFlow! >= 0 ? 75 : 40,
            o.finance?.netCashFlow! >= 0 ? 65 : 35,
            Math.min(100, Math.round(((o.assets?.totalCurrentValue ?? 0) / 1000000) * 10)) || 50,
            g.pct,
            Math.min(100, Math.round((o.health?.workoutsCount ?? 0) * 10)) || 40,
            o.business?.netProfit! >= 0 ? 60 : 30,
            Math.min(100, Math.round((o.learning?.totalStudyMinutes ?? 0) / 10)) || 25,
          ],
          backgroundColor: [
            'rgba(15, 118, 110, 0.8)',
            'rgba(15, 118, 110, 0.8)',
            'rgba(29, 78, 216, 0.8)',
            'rgba(30, 58, 95, 0.8)',
            'rgba(15, 118, 110, 0.8)',
            'rgba(180, 35, 24, 0.8)',
            'rgba(180, 83, 9, 0.8)',
          ],
          borderWidth: 0,
          borderRadius: 8,
          barThickness: 40,
        },
      ],
    };
  });

  protected readonly domainChartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.parsed.x}% health`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        max: 100,
        grid: { color: '#eef2f7' },
        ticks: { font: { size: 11 }, color: '#616e7c', callback: (v: any) => `${v}%` },
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 12, weight: '600' }, color: '#1f2933' },
      },
    },
  }));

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

    /* Mark loadedOnce reactively */
    effect(() => {
      this.loading();
      this.initialLoading();
      this.loadedOnce();
    }, { allowSignalWrites: true });

    /* Today */
    setLoading('today', true);
    this.sessions.daily(localDay()).subscribe({
      next: (v) => { this.today.set(v); setLoading('today', false); this.markLoaded(); },
      error: (e) => { onError(e); setLoading('today', false); },
    });

    /* Month range */
    setLoading('month', true);
    this.sessions.range(localDay(-29), localDay()).subscribe({
      next: (v) => { this.month.set(v); setLoading('month', false); this.markLoaded(); },
      error: (e) => { onError(e); setLoading('month', false); },
    });

    /* Bankroll balance */
    setLoading('balance', true);
    this.bankroll.balance().subscribe({
      next: (v) => { this.balance.set(v); setLoading('balance', false); this.markLoaded(); },
      error: (e) => { onError(e); setLoading('balance', false); },
    });

    /* Recent sessions */
    setLoading('recent', true);
    this.sessions.list().subscribe({
      next: (v) => { this.recent.set(v.slice(0, 5)); setLoading('recent', false); this.markLoaded(); },
      error: (e) => { onError(e); setLoading('recent', false); },
    });

    /* Life overview */
    setLoading('overview', true);
    this.life.overview(localDay(-29), localDay()).subscribe({
      next: (v) => { this.overview.set(v); setLoading('overview', false); this.markLoaded(); },
      error: (e) => { onError(e); setLoading('overview', false); },
    });

    /* Recent finance */
    setLoading('finance', true);
    this.life.listFinance().subscribe({
      next: (v) => { this.recentFinance.set(v.slice(0, 20)); setLoading('finance', false); this.markLoaded(); },
      error: (e) => { onError(e); setLoading('finance', false); },
    });

    /* Household low stock */
    setLoading('household', true);
    this.life.listHouseholdItems().subscribe({
      next: (items) => {
        this.lowStock.set(items.filter((i) => i.status !== 'in_stock').slice(0, 4));
        setLoading('household', false);
        this.markLoaded();
      },
      error: (e) => { onError(e); setLoading('household', false); },
    });

    /* Goals */
    setLoading('goals', true);
    this.life.listGoals().subscribe({
      next: (g) => { this.goals.set(g); setLoading('goals', false); this.markLoaded(); },
      error: (e) => { onError(e); setLoading('goals', false); },
    });
  }

  private markLoaded() {
    this.loadedOnce.set(true);
    /* If nothing is loading anymore and we haven't errored, initial load is done */
    if (this.allLoaded() && !this.error()) {
      this.initialLoading.set(false);
    }
  }

  /** Retry the full load. */
  retry() {
    this.retryCount.update((n) => n + 1);
    const fail = (e: unknown) => this.error.set(errorText(e, 'Some figures could not be loaded.'));
    this.loadAll(fail);
  }
}
