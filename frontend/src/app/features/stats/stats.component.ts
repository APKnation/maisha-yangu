import { Component, computed, inject, signal } from '@angular/core';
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
import { errorText, localDay, money, tone } from '../../core/util/format';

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
    const o = this.overview();
    const s = this.summary();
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
      o?.finance?.income ?? 0,
      (o?.finance?.expenses ?? 0) + (o?.finance?.purchases ?? 0) + (o?.finance?.bills ?? 0),
      s?.deposits ?? 0,
      s?.withdrawals ?? 0,
      o?.business?.totalSales ?? 0,
      o?.household?.totalCost ?? 0,
      o?.transport?.totalCost ?? 0,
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

    this.api.range(this.start(), this.end()).subscribe({
      next: (s) => {
        this.summary.set(s);
        this.loading.set(false);
      },
      error: (e) => {
        this.summary.set(null);
        this.error.set(errorText(e, 'Failed to load stats.'));
        this.loading.set(false);
      },
    });
    this.life.overview(this.start(), this.end()).subscribe({
      next: (o) => this.overview.set(o),
    });
    this.life.listFinance(params).subscribe({ next: (r) => this.financeRows.set(r) });
    this.bankroll.list().subscribe({ next: (r) => this.bankrollRows.set(r) });
    this.life.listHouseholdLogs(params).subscribe({ next: (r) => this.householdRows.set(r) });
    this.life.listTransport(params).subscribe({ next: (r) => this.transportRows.set(r) });
    this.life.listBusinessActivities(params).subscribe({ next: (r) => this.businessRows.set(r) });
  }
}
