import { Component, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import { LifeService } from '../../core/services/life.service';
import { ChartComponent } from '../../shared/chart/chart.component';
import type { RangeSummary } from '../../core/models/session.model';
import type { BankrollTransaction } from '../../core/models/bankroll.model';
import type {
  BusinessActivity,
  FinanceRecord,
  HouseholdLog,
  LifeOverview,
  TransportLog,
} from '../../core/models/life.model';
import { localDay, money, tone } from '../../core/util/format';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [ChartComponent],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css',
})
export class StatsComponent {
  private api = inject(SessionService);
  private bankroll = inject(BankrollService);
  private life = inject(LifeService);

  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly presets = [7, 30, 90, 365];
  protected readonly start = signal(localDay(-29));
  protected readonly end = signal(localDay());
  protected readonly summary = signal<RangeSummary | null>(null);
  protected readonly overview = signal<LifeOverview | null>(null);
  protected readonly financeRows = signal<FinanceRecord[]>([]);
  protected readonly bankrollRows = signal<BankrollTransaction[]>([]);
  protected readonly householdRows = signal<HouseholdLog[]>([]);
  protected readonly transportRows = signal<TransportLog[]>([]);
  protected readonly businessRows = signal<BusinessActivity[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  /** Computed bankroll totals in the selected date range (falls back to raw rows if stats RPC is unavailable). */
  protected readonly bankrollTotals = computed(() => {
    const s = this.summary();
    const start = this.start();
    const end = this.end();
    const inRange = this.bankrollRows().filter((b) => b.date >= start && b.date <= end);
    const deposits = s?.deposits ?? inRange.filter((b) => b.type === 'deposit').reduce((sum, b) => sum + b.amount, 0);
    const withdrawals = s?.withdrawals ?? inRange.filter((b) => b.type === 'withdrawal').reduce((sum, b) => sum + b.amount, 0);
    return { deposits, withdrawals, net: deposits - withdrawals };
  });

  /** Computed finance totals in the selected date range. */
  protected readonly financeTotals = computed(() => {
    const f = this.overview()?.finance;
    if (f) {
      return {
        income: f.income,
        outflow: f.expenses + f.purchases + f.bills,
        net: f.netCashFlow,
      };
    }
    const rows = this.financeRows().filter((r) => r.status !== 'cancelled');
    const income = rows.filter((r) => r.type === 'income').reduce((s, r) => s + r.amount, 0);
    const outflow = rows
      .filter((r) => r.type === 'expense' || r.type === 'purchase' || r.type === 'bill')
      .reduce((s, r) => s + r.amount, 0);
    return { income, outflow, net: income - outflow };
  });

  /** Computed business totals in the selected date range. */
  protected readonly businessTotals = computed(() => {
    const b = this.overview()?.business;
    if (b) return { sales: b.totalSales, purchases: b.businessPurchases, net: b.netProfit };
    const rows = this.businessRows();
    const sales = rows.filter((r) => r.type === 'sale').reduce((s, r) => s + r.amount, 0);
    const purchases = rows.filter((r) => r.type === 'purchase').reduce((s, r) => s + r.amount, 0);
    return { sales, purchases, net: sales - purchases };
  });

  /** Computed household & transport totals in the selected date range. */
  protected readonly domainTotals = computed(() => {
    const h = this.overview()?.household?.totalCost ?? this.householdRows().reduce((s, r) => s + r.cost, 0);
    const t = this.overview()?.transport?.totalCost ?? this.transportRows().reduce((s, r) => s + r.cost, 0);
    return { household: h, transport: t };
  });

  /** Daily net cash flow & session result chart across the selected date range. */
  protected readonly dailyTimeline = computed(() => {
    const start = this.start();
    const end = this.end();
    const map = new Map<string, { inflow: number; outflow: number }>();
    const touch = (date: string) => {
      if (date < start || date > end) return null;
      if (!map.has(date)) map.set(date, { inflow: 0, outflow: 0 });
      return map.get(date)!;
    };

    for (const r of this.financeRows()) {
      const row = touch(r.date);
      if (!row || r.status === 'cancelled') continue;
      if (r.type === 'income' || r.type === 'savings') row.inflow += r.amount;
      else row.outflow += r.amount;
    }
    for (const b of this.bankrollRows()) {
      const row = touch(b.date);
      if (!row) continue;
      if (b.type === 'deposit') row.inflow += b.amount;
      else row.outflow += b.amount;
    }
    for (const h of this.householdRows()) {
      const row = touch(h.date);
      if (row && h.cost > 0) row.outflow += h.cost;
    }
    for (const t of this.transportRows()) {
      const row = touch(t.date);
      if (row && t.cost > 0) row.outflow += t.cost;
    }
    for (const bz of this.businessRows()) {
      const row = touch(bz.date);
      if (!row) continue;
      if (bz.type === 'sale' || bz.type === 'payment_received') row.inflow += bz.amount;
      else if (bz.type === 'purchase') row.outflow += bz.amount;
    }
    for (const d of this.summary()?.byDate ?? []) {
      const row = touch(d.date);
      if (!row) continue;
      if (d.profit >= 0) row.inflow += d.profit;
      else row.outflow += Math.abs(d.profit);
    }

    const sorted = [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
    return {
      hasData: sorted.length > 0,
      firstDate: sorted[0]?.[0] ?? '',
      lastDate: sorted[sorted.length - 1]?.[0] ?? '',
      data: {
        labels: sorted.map(([d]) => d.slice(5)),
        datasets: [
          {
            label: 'Inflow / Gains',
            data: sorted.map(([, v]) => v.inflow),
            backgroundColor: '#285882',
            borderRadius: 4,
            maxBarThickness: 18,
          },
          {
            label: 'Outflow / Costs',
            data: sorted.map(([, v]) => v.outflow),
            backgroundColor: '#e11d48',
            borderRadius: 4,
            maxBarThickness: 18,
          },
        ],
      },
    };
  });

  /** Category breakdown chart across all financial & life domains in range. */
  protected readonly domainChartData = computed(() => {
    const fin = this.financeTotals();
    const bk = this.bankrollTotals();
    const bz = this.businessTotals();
    const dom = this.domainTotals();
    const labels = [
      'Finance Income',
      'Finance Expenses',
      'Bankroll In',
      'Bankroll Out',
      'Business Sales',
      'Household',
      'Transport',
    ];
    const values = [
      fin.income,
      fin.outflow,
      bk.deposits,
      bk.withdrawals,
      bz.sales,
      dom.household,
      dom.transport,
    ];
    return {
      hasData: values.some((v) => v > 0),
      data: {
        labels,
        datasets: [
          {
            label: 'Amount (TSh)',
            data: values,
            backgroundColor: [
              '#285882',
              '#e11d48',
              '#0ea5e9',
              '#f59e0b',
              '#6366f1',
              '#64748b',
              '#fb7185',
            ],
            borderRadius: 6,
            maxBarThickness: 28,
          },
        ],
      },
    };
  });

  protected readonly chartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 450 },
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: { boxWidth: 10, font: { size: 11 }, color: '#475569' },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 10,
        callbacks: {
          label: (ctx: { dataset: { label?: string }; parsed: { y?: number } }) =>
            `${ctx.dataset.label ?? 'Amount'}: TSh ${(ctx.parsed.y ?? 0).toLocaleString()}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#64748b' } },
      y: {
        grid: { color: '#eef2f6' },
        ticks: {
          font: { size: 11 },
          color: '#64748b',
          callback: (v: number | string) => `TSh ${Number(v).toLocaleString()}`,
        },
      },
    },
  }));

  constructor() {
    this.load();
  }

  preset(days: number) {
    this.start.set(localDay(1 - days));
    this.end.set(localDay());
    this.load();
  }

  isPreset(days: number) {
    return this.end() === localDay() && this.start() === localDay(1 - days);
  }

  load() {
    if (!this.start() || !this.end() || this.start() > this.end()) {
      this.error.set('Choose a start date on or before the end date.');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    const params = { startDate: this.start(), endDate: this.end() };

    forkJoin({
      summary: this.api.range(this.start(), this.end()).pipe(catchError(() => of(null))),
      overview: this.life.overview(this.start(), this.end()).pipe(catchError(() => of(null))),
      finance: this.life.listFinance(params).pipe(catchError(() => of([] as FinanceRecord[]))),
      bankroll: this.bankroll.list().pipe(catchError(() => of([] as BankrollTransaction[]))),
      household: this.life.listHouseholdLogs(params).pipe(catchError(() => of([] as HouseholdLog[]))),
      transport: this.life.listTransport(params).pipe(catchError(() => of([] as TransportLog[]))),
      business: this.life.listBusinessActivities(params).pipe(catchError(() => of([] as BusinessActivity[]))),
    }).subscribe({
      next: (res) => {
        this.summary.set(res.summary);
        this.overview.set(res.overview);
        this.financeRows.set(res.finance);
        this.bankrollRows.set(res.bankroll);
        this.householdRows.set(res.household);
        this.transportRows.set(res.transport);
        this.businessRows.set(res.business);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Some statistics could not be loaded.');
        this.loading.set(false);
      },
    });
  }
}
