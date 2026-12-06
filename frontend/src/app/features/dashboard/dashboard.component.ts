import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import type { DailySummary } from '../../core/models/session.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private auth = inject(AuthService);
  private sessionSvc = inject(SessionService);
  private bankrollSvc = inject(BankrollService);

  protected readonly user = this.auth.currentUser$;
  protected readonly summary = signal<DailySummary | null>(null);
  protected readonly balance = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly today = new Date().toISOString().split('T')[0];

  constructor() {
    effect(() => {
      this.loadData();
    });
  }

  loadData() {
    this.loading.set(true);
    this.sessionSvc.daily(this.today).subscribe({
      next: (s) => this.summary.set(s),
      error: () => this.summary.set(null),
    });
    this.bankrollSvc.balance().subscribe({
      next: (b) => this.balance.set(b.balance),
      error: () => this.balance.set(null),
      complete: () => this.loading.set(false),
    });
  }

  protected readonly profitColor = computed(() => {
    const p = this.summary()?.profit ?? 0;
    return p > 0 ? 'text-poker-main' : p < 0 ? 'text-red-500' : 'text-poker-medium';
  });

  protected playTimeHours() {
    const m = this.summary()?.durationMinutes ?? 0;
    return Math.round(m / 60);
  }
}
