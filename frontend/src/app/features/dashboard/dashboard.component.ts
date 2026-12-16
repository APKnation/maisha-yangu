import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SessionService } from '../../core/services/session.service';
import { BankrollService } from '../../core/services/bankroll.service';
import { LifeService } from '../../core/services/life.service';
import type { DailySummary, PokerSession, RangeSummary } from '../../core/models/session.model';
import type { BalanceResponse } from '../../core/models/bankroll.model';
import type { LifeOverview } from '../../core/models/life.model';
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
  protected readonly error = signal<string | null>(null);

  constructor() {
    const fail = (e: unknown) => this.error.set(errorText(e, 'Some figures could not be loaded.'));
    this.sessions.daily(localDay()).subscribe({ next: (v) => this.today.set(v), error: fail });
    this.sessions.range(localDay(-29), localDay()).subscribe({ next: (v) => this.month.set(v), error: fail });
    this.bankroll.balance().subscribe({ next: (v) => this.balance.set(v), error: fail });
    this.sessions.list().subscribe({ next: (v) => this.recent.set(v.slice(0, 5)), error: fail });
    this.life.overview(localDay(-29), localDay()).subscribe({ next: (v) => this.overview.set(v) });
  }
}
