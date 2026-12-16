import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SessionService } from '../../core/services/session.service';
import type { CreateSessionDto, GameType, PokerSession } from '../../core/models/session.model';
import { errorText, localDay, money, tone } from '../../core/util/format';

@Component({
  selector: 'app-sessions',
  imports: [ReactiveFormsModule],
  templateUrl: './sessions.component.html',
  styleUrl: './sessions.component.css',
})
export class SessionsComponent {
  private api = inject(SessionService);
  private fb = inject(FormBuilder);

  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly sessions = signal<PokerSession[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly filter = signal<GameType | ''>('');
  /** null: form closed, 'new': creating, otherwise the id being edited. */
  protected readonly editing = signal<string | null>(null);

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    gameType: ['cash' as GameType, Validators.required],
    stakes: ['', [Validators.required, Validators.maxLength(50)]],
    buyIn: [null as number | null, [Validators.required, Validators.min(0)]],
    cashOut: [null as number | null, Validators.min(0)],
    durationMinutes: [null as number | null, Validators.min(0)],
    location: ['', Validators.maxLength(200)],
    notes: ['', Validators.maxLength(1000)],
  });

  constructor() {
    this.load();
  }

  load() {
    this.api.list(this.filter()).subscribe({
      next: (sessions) => {
        this.sessions.set(sessions);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorText(e, 'Failed to load sessions.'));
        this.loading.set(false);
      },
    });
  }

  setFilter(value: GameType | '') {
    this.filter.set(value);
    this.load();
  }

  open(session?: PokerSession) {
    this.error.set(null);
    this.form.reset(
      session
        ? { ...session, location: session.location ?? '', notes: session.notes ?? '' }
        : { date: localDay(), gameType: 'cash', stakes: '', location: '', notes: '' },
    );
    this.editing.set(session?.id ?? 'new');
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const dto = {
      ...value,
      durationMinutes: value.durationMinutes ?? 0,
      location: value.location || null,
      notes: value.notes || null,
    } as CreateSessionDto;
    const id = this.editing();
    this.saving.set(true);
    const request = id === 'new' ? this.api.create(dto) : this.api.update(id!, dto);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(null);
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save the session.'));
      },
    });
  }

  remove(id: string) {
    if (!confirm('Delete this session?')) return;
    this.api.remove(id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(errorText(e, 'Failed to delete the session.')),
    });
  }
}
