import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import type {
  Goal,
  LearningCategory,
  LearningLog,
  LearningSummary,
} from '../../core/models/life.model';
import { errorText, localDay } from '../../core/util/format';

@Component({
  selector: 'app-learning',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Learning &amp; Education</h1>
          <p class="subtitle">Books, courses, study time, lessons, new skills, exams &amp; assignments</p>
        </div>
        <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">
          {{ showForm() ? 'Cancel' : '+ Add learning log' }}
        </button>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card"><p class="stat-label">Study Time</p><p class="stat-value">{{ summary()?.totalStudyMinutes ?? 0 }} min</p></div>
        <div class="card"><p class="stat-label">Books · Courses</p><p class="stat-value">{{ summary()?.booksCompleted ?? 0 }} / {{ summary()?.coursesCompleted ?? 0 }}</p></div>
        <div class="card"><p class="stat-label">Lessons Completed</p><p class="stat-value">{{ summary()?.lessonsCompleted ?? 0 }}</p></div>
        <div class="card"><p class="stat-label">Skills · Exams</p><p class="stat-value">{{ summary()?.skillsAcquired ?? 0 }} / {{ summary()?.examsLogged ?? 0 }}</p></div>
      </div>

      @if (showForm()) {
        <form class="card space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <h2 class="text-base font-normal text-ink">New Learning Entry</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                <option value="book">book</option><option value="course">course</option>
                <option value="study_session">study_session</option><option value="lesson">lesson</option>
                <option value="skill">skill</option><option value="exam_assignment">exam_assignment</option>
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" /></div>
            <div>
              <label class="label">Status</label>
              <select class="input" formControlName="status">
                <option value="planned">planned</option>
                <option value="in_progress">in_progress</option>
                <option value="completed">completed</option>
              </select>
            </div>
            <div><label class="label">Study Minutes</label><input class="input" type="number" formControlName="durationMinutes" /></div>
            <div><label class="label">Progress (%)</label><input class="input" type="number" min="0" max="100" formControlName="progressPercent" /></div>
            <div>
              <label class="label">Educational Goal</label>
              <select class="input" formControlName="goalId">
                <option value="">None</option>
                @for (g of goals(); track g.id) { <option [value]="g.id">{{ g.title }}</option> }
              </select>
            </div>
            <div class="flex items-center gap-2 pt-6">
              <input id="lr-time" type="checkbox" formControlName="recordTime" />
              <label for="lr-time" class="text-sm">Sync study time to Time Management</label>
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingId() ? 'Update log' : '+ Save') }}
            </button>
          </div>
        </form>
      }

      <div class="card">
        <h2 class="card-title">Learning Logs</h2>
        @if (logs().length === 0) { <p class="empty">No learning logs yet.</p> }
        @else {
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Date</th><th>Category</th><th>Title</th><th>Status</th><th class="num">Minutes</th><th class="num">Progress</th><th></th></tr></thead>
              <tbody>
                @for (l of logs(); track l.id) {
                  <tr>
                    <td>{{ l.date }}</td>
                    <td><span class="badge">{{ l.category.replace('_', ' ') }}</span></td>
                    <td class="font-medium">{{ l.title }}</td>
                    <td>
                      <select class="input w-auto py-1 text-xs" [value]="l.status" (change)="updateStatus(l.id, $any($event.target).value)">
                        <option value="planned">planned</option>
                        <option value="in_progress">in_progress</option>
                        <option value="completed">completed</option>
                      </select>
                    </td>
                    <td class="num">{{ l.durationMinutes }}</td>
                    <td class="num">
                      <button type="button" class="link-plain" (click)="bumpProgress(l)">{{ l.progressPercent }}%</button>
                    </td>
                    <td class="num space-x-3">
                      <button type="button" class="link-plain" (click)="edit(l)">Edit</button>
                      <button type="button" class="link-plain text-primary-deep inline-flex items-center gap-1" [disabled]="busyId() === l.id" (click)="remove(l.id)">
                        @if (busyId() === l.id) { <span class="spinner"></span> }
                        {{ busyId() === l.id ? 'Deleting...' : 'Delete' }}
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
export class LearningComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly busyId = signal<string | null>(null);
  protected readonly summary = signal<LearningSummary | null>(null);
  protected readonly logs = signal<LearningLog[]>([]);
  protected readonly goals = signal<Goal[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    category: ['study_session' as LearningCategory, Validators.required],
    title: ['', Validators.required],
    status: ['in_progress' as 'planned' | 'in_progress' | 'completed'],
    durationMinutes: [30],
    progressPercent: [0],
    goalId: [''],
    recordTime: [true],
  });

  constructor() {
    this.load();
    this.life.listGoals().subscribe({ next: (g) => this.goals.set(g) });
  }

  load() {
    this.life.learningSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.life.listLearning().subscribe({ next: (l) => this.logs.set(l) });
  }

  edit(l: LearningLog) {
    this.editingId.set(l.id);
    this.form.patchValue({
      date: l.date,
      category: l.category,
      title: l.title,
      status: l.status,
      durationMinutes: l.durationMinutes,
      progressPercent: l.progressPercent,
      recordTime: false,
    });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form.reset({ date: localDay(), category: 'study_session', status: 'in_progress', durationMinutes: 30, progressPercent: 0, recordTime: true });
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      category: v.category,
      title: v.title,
      status: v.status,
      durationMinutes: Number(v.durationMinutes ?? 0),
      progressPercent: Number(v.progressPercent ?? 0),
      goalId: v.goalId || null,
      recordTime: Boolean(v.recordTime),
    };
    const id = this.editingId();
    const req = id ? this.life.updateLearning(id, payload) : this.life.createLearning(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save learning log.'));
      },
    });
  }

  updateStatus(id: string, status: string) {
    this.life.updateLearning(id, { status }).subscribe({ next: () => this.load() });
  }

  bumpProgress(l: LearningLog) {
    const next = Math.min(100, l.progressPercent + 25);
    this.life.updateLearning(l.id, { progressPercent: next, status: next === 100 ? 'completed' : l.status }).subscribe({ next: () => this.load() });
  }

  remove(id: string) {
    if (!confirm('Delete this learning log?')) return;
    this.busyId.set(id);
    this.life.removeLearning(id).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: () => this.busyId.set(null),
    });
  }
}
