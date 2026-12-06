import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SessionService } from '../../core/services/session.service';
import type { PokerSession } from '../../core/models/session.model';

@Component({
  selector: 'app-sessions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sessions.component.html',
  styleUrl: './sessions.component.css',
})
export class SessionsComponent {
  private sessionSvc = inject(SessionService);
  private router = inject(Router);

  protected readonly sessions = signal<PokerSession[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.loadSessions();
  }

  loadSessions() {
    this.loading.set(true);
    this.sessionSvc.list().subscribe({
      next: (s) => {
        this.sessions.set(s.sort((a, b) => (a.date < b.date ? 1 : -1)));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load sessions.');
        this.loading.set(false);
      },
    });
  }

  trackById = (_: number, s: PokerSession) => s.id;

  protected readonly profitLabel = (p: number | null) => {
    if (p === null) return { label: 'Open', color: 'text-poker-medium' };
    return p > 0
      ? { label: `+$${p.toFixed(2)}`, color: 'text-poker-main trend-up' }
      : { label: `-$${Math.abs(p).toFixed(2)}`, color: 'text-red-500 trend-down' };
  };

  newSession() {
    this.router.navigateByUrl('/sessions/new');
  }

  editSession(id: string) {
    this.router.navigateByUrl(`/sessions/${id}/edit`);
  }

  deleteSession(id: string) {
    if (!confirm('Delete this session?')) return;
    this.sessionSvc.remove(id).subscribe({
      next: () => this.sessions.set(this.sessions().filter((s) => s.id !== id)),
      error: () => this.error.set('Failed to delete session.'),
    });
  }

  protected readonly gameTypeBadge = (t: string) => ({
    cash: 'bg-poker-light text-poker-dark',
    tournament: 'bg-poker-lighter text-poker-dark',
  }[t] || 'bg-poker-light text-poker-dark');
}
