import { Component, computed, inject, signal } from '@angular/core';
import { SessionService } from '../../core/services/session.service';
import { LifeService } from '../../core/services/life.service';
import { ChartComponent } from '../../shared/chart/chart.component';
import type { RangeSummary } from '../../core/models/session.model';
import type { LifeOverview } from '../../core/models/life.model';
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
  private life = inject(LifeService);

  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly presets = [7, 30, 90, 365];
  protected readonly start = signal(localDay(-29));
  protected readonly end = signal(localDay());
  protected readonly summary = signal<RangeSummary | null>(null);
  protected readonly overview = signal<LifeOverview | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  /** Bar heights as a share of the largest daily swing. */
  protected readonly bars = computed(() => {
    const days = this.summary()?.byDate ?? [];
    const peak = Math.max(1, ...days.map((d) => Math.abs(d.profit)));
    return days.map((d) => ({ ...d, size: (Math.abs(d.profit) / peak) * 100 }));
  });

  /** Chart.js data for daily result bar chart */
  protected readonly statsChartData = computed(() => {
    const days = this.summary()?.byDate ?? [];
    return {
      labels: days.map((d) => d.date.slice(5)),
      datasets: [
        {
          label: 'Daily Result',
          data: days.map((d) => d.profit),
          backgroundColor: days.map((d) => (d.profit >= 0 ? '#0f766e' : '#b42318')),
          borderRadius: 4,
          barThickness: 'flex',
          maxBarThickness: 16,
        },
      ],
    };
  });

  protected readonly statsChartOptions = computed(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 600, easing: 'easeInOutQuart' },
    plugins: {
      legend: { display: false },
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
            const v = ctx.parsed.y ?? 0;
            return `TSh ${v.toLocaleString()}`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#64748b' } },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10 }, color: '#64748b', callback: (v: any) => `TSh ${v}` },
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
  }
}
