import { Component, computed, inject, signal } from '@angular/core';
import { SessionService } from '../../core/services/session.service';
import { LifeService } from '../../core/services/life.service';
import type { RangeSummary } from '../../core/models/session.model';
import type { LifeOverview } from '../../core/models/life.model';
import { errorText, localDay, money, tone } from '../../core/util/format';

@Component({
  selector: 'app-stats',
  imports: [],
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
