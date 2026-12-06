import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SessionService } from '../../core/services/session.service';
import type { RangeSummary } from '../../core/models/session.model';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css',
})
export class StatsComponent {
  private sessionSvc = inject(SessionService);

  protected readonly summary = signal<RangeSummary | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly startDate = signal(new Date().toISOString().split('T')[0]);
  protected readonly endDate = signal(new Date().toISOString().split('T')[0]);

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.sessionSvc.range(this.startDate(), this.endDate()).subscribe({
      next: (s) => this.summary.set(s),
      error: () => this.error.set('Failed to load stats.'),
      complete: () => this.loading.set(false),
    });
  }

  protected readonly profitPct = (summary: RangeSummary) => {
    const buyIn = summary.buyIn || 1;
    return Math.round((summary.profit / buyIn) * 100);
  };

  protected barHeight = (value: number, max: number) => {
    if (!max) return 0;
    return Math.max(20, Math.round((value / max) * 70));
  };
}
