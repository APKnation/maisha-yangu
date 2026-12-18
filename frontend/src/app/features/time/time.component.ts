import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import type {
  DailyTimeSummary,
  Goal,
  TimeCategory,
  TimeEntry,
} from '../../core/models/life.model';
import { errorText, localDay } from '../../core/util/format';

@Component({
  selector: 'app-time',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Time Management</h1>
          <p class="subtitle">Wake-up time, work, rest, social media, daily schedules &amp; daily goals</p>
        </div>
        <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">
          {{ showForm() ? 'Cancel' : '+ Add time entry' }}
        </button>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card"><p class="stat-label">Wake-up Time</p><p class="stat-value">{{ today()?.wakeUpTime || '—' }}</p></div>
        <div class="card"><p class="stat-label">Work · Rest Today</p><p class="stat-value">{{ today()?.workMinutes ?? 0 }}m</p><p class="subtitle text-xs">Rest: {{ today()?.restMinutes ?? 0 }}m</p></div>
        <div class="card"><p class="stat-label">Social Media Today</p><p class="stat-value">{{ today()?.socialMediaMinutes ?? 0 }} min</p></div>
        <div class="card"><p class="stat-label">Completed Goals · Tasks</p><p class="stat-value text-gain">{{ today()?.completedDailyGoals ?? 0 }} / {{ today()?.completedActivities ?? 0 }}</p></div>
      </div>

      @if (showForm()) {
        <form class="card space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <h2 class="text-base font-normal text-ink">Log Time / Schedule</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                <option value="wake_up">wake_up</option><option value="work">work</option>
                <option value="rest">rest</option><option value="activity">activity</option>
                <option value="social_media">social_media</option><option value="schedule">schedule</option>
                <option value="daily_goal">daily_goal</option>
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" /></div>
            <div><label class="label">Start (HH:MM)</label><input class="input" type="time" formControlName="startTime" /></div>
            <div><label class="label">Duration (min)</label><input class="input" type="number" formControlName="durationMinutes" /></div>
            <div>
              <label class="label">Linked Goal</label>
              <select class="input" formControlName="goalId">
                <option value="">None</option>
                @for (g of goals(); track g.id) { <option [value]="g.id">{{ g.title }}</option> }
              </select>
            </div>
            <div class="flex items-center gap-2"><input id="tm-done" type="checkbox" formControlName="completed" /><label for="tm-done" class="text-sm">Completed</label></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingId() ? 'Update entry' : '+ Save') }}
            </button>
          </div>
        </form>
      }

      <div class="card">
        <h2 class="card-title">Time &amp; Schedule Entries</h2>
        @if (entries().length === 0) { <p class="empty">No time entries yet.</p> }
        @else {
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Date</th><th>Category</th><th>Title</th><th>Start</th><th class="num">Minutes</th><th>Status</th><th></th></tr></thead>
              <tbody>
                @for (e of entries(); track e.id) {
                  <tr>
                    <td>{{ e.date }}</td>
                    <td><span class="badge">{{ e.category.replace('_', ' ') }}</span></td>
                    <td>{{ e.title }}</td>
                    <td>{{ e.startTime || '—' }}</td>
                    <td class="num">{{ e.durationMinutes }}</td>
                    <td>
                      <button type="button" class="link-plain" (click)="toggle(e)">
                        {{ e.completed ? 'Completed' : 'Mark done' }}
                      </button>
                    </td>
                    <td class="num space-x-3">
                      <button type="button" class="link-plain" (click)="edit(e)">Edit</button>
                      <button type="button" class="link-plain text-primary-deep inline-flex items-center gap-1" [disabled]="busyId() === e.id" (click)="remove(e.id)">
                        @if (busyId() === e.id) { <span class="spinner"></span> }
                        {{ busyId() === e.id ? 'Deleting...' : 'Delete' }}
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class TimeComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly busyId = signal<string | null>(null);
  protected readonly today = signal<DailyTimeSummary | null>(null);
  protected readonly entries = signal<TimeEntry[]>([]);
  protected readonly goals = signal<Goal[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    category: ['work' as TimeCategory, Validators.required],
    title: ['', Validators.required],
    startTime: [''],
    durationMinutes: [60],
    goalId: [''],
    completed: [true],
  });

  constructor() {
    this.load();
    this.life.listGoals().subscribe({ next: (g) => this.goals.set(g) });
  }

  load() {
    this.life.dailyTimeSummary(localDay()).subscribe({ next: (s) => this.today.set(s) });
    this.life.listTime().subscribe({ next: (rows) => this.entries.set(rows) });
  }

  edit(e: TimeEntry) {
    this.editingId.set(e.id);
    this.form.patchValue({
      date: e.date,
      category: e.category,
      title: e.title,
      startTime: e.startTime ?? '',
      durationMinutes: e.durationMinutes,
      completed: e.completed,
    });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form.reset({ date: localDay(), category: 'work', durationMinutes: 60, completed: true });
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      category: v.category,
      title: v.title,
      startTime: v.startTime || null,
      durationMinutes: Number(v.durationMinutes ?? 0),
      goalId: v.goalId || null,
      completed: Boolean(v.completed),
    };
    const id = this.editingId();
    const req = id ? this.life.updateTime(id, payload) : this.life.createTime(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save time entry.'));
      },
    });
  }

  toggle(e: TimeEntry) {
    this.life.updateTime(e.id, { completed: !e.completed }).subscribe({ next: () => this.load() });
  }

  remove(id: string) {
    if (!confirm('Delete time entry?')) return;
    this.busyId.set(id);
    this.life.removeTime(id).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: () => this.busyId.set(null),
    });
  }
}
