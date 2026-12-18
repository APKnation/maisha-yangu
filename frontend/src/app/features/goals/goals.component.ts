import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import type {
  DevelopmentReflection,
  Goal,
  GoalsSummary,
} from '../../core/models/life.model';
import { errorText, localDay } from '../../core/util/format';

@Component({
  selector: 'app-goals',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Goals &amp; Personal Development</h1>
          <p class="subtitle">Monthly, yearly, financial &amp; health goals, achievements, challenges &amp; lessons learned</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'goals'" (click)="tab.set('goals')">Goals ({{ goals().length }})</button>
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'reflections'" (click)="tab.set('reflections')">Reflections ({{ reflections().length }})</button>
          <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">{{ showForm() ? 'Cancel' : '+ Add new' }}</button>
        </div>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card"><p class="stat-label">Active Goals</p><p class="stat-value">{{ summary()?.activeGoals ?? 0 }}</p><p class="subtitle text-xs">{{ summary()?.achievedGoals ?? 0 }} achieved</p></div>
        <div class="card"><p class="stat-label">Achievements</p><p class="stat-value text-gain">{{ summary()?.achievementsLogged ?? 0 }}</p></div>
        <div class="card"><p class="stat-label">Challenges</p><p class="stat-value">{{ summary()?.challengesLogged ?? 0 }}</p></div>
        <div class="card"><p class="stat-label">Lessons Learned</p><p class="stat-value">{{ summary()?.lessonsLearned ?? 0 }}</p></div>
      </div>

      @if (showForm() && tab() === 'goals') {
        <form class="card space-y-4" [formGroup]="goalForm" (ngSubmit)="submitGoal()">
          <h2 class="text-base font-normal text-ink">Create Goal</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" /></div>
            <div>
              <label class="label">Timeframe</label>
              <select class="input" formControlName="timeframe">
                <option value="daily">daily</option><option value="weekly">weekly</option>
                <option value="monthly">monthly</option><option value="yearly">yearly</option>
              </select>
            </div>
            <div>
              <label class="label">Domain</label>
              <select class="input" formControlName="domain">
                <option value="financial">financial</option><option value="health">health</option>
                <option value="educational">educational</option><option value="career">career</option>
                <option value="personal">personal</option><option value="social">social</option>
              </select>
            </div>
            <div><label class="label">Target Value</label><input class="input" type="number" formControlName="targetValue" /></div>
            <div><label class="label">Unit</label><input class="input" type="text" formControlName="unit" placeholder="TSh, kg, books" /></div>
            <div><label class="label">Target Date</label><input class="input" type="date" formControlName="targetDate" /></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingGoalId() ? 'Update goal' : '+ Save goal') }}
            </button>
          </div>
        </form>
      }

      @if (showForm() && tab() === 'reflections') {
        <form class="card space-y-4" [formGroup]="reflForm" (ngSubmit)="submitReflection()">
          <h2 class="text-base font-normal text-ink">Log Achievement, Challenge, or Lesson</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Type</label>
              <select class="input" formControlName="type">
                <option value="achievement">achievement</option>
                <option value="challenge">challenge</option>
                <option value="lesson_learned">lesson_learned</option>
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" /></div>
            <div>
              <label class="label">Related Goal</label>
              <select class="input" formControlName="goalId">
                <option value="">None</option>
                @for (g of goals(); track g.id) { <option [value]="g.id">{{ g.title }}</option> }
              </select>
            </div>
            <div class="sm:col-span-2"><label class="label">Description</label><input class="input" type="text" formControlName="description" /></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingReflId() ? 'Update reflection' : '+ Save') }}
            </button>
          </div>
        </form>
      }

      @if (tab() === 'goals') {
        <div class="card">
          <h2 class="card-title">Goals</h2>
          @if (goals().length === 0) { <p class="empty">No goals yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Title</th><th>Timeframe</th><th>Domain</th><th class="num">Progress</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  @for (g of goals(); track g.id) {
                    <tr>
                      <td class="font-medium">{{ g.title }}</td>
                      <td class="capitalize">{{ g.timeframe }}</td>
                      <td><span class="badge capitalize">{{ g.domain }}</span></td>
                      <td class="num">{{ g.currentValue }} / {{ g.targetValue ?? '—' }} {{ g.unit ?? '' }}</td>
                      <td>
                        <button type="button" class="link-plain" (click)="markAchieved(g)">
                          {{ g.status === 'achieved' ? 'Achieved' : 'Mark achieved' }}
                        </button>
                      </td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editGoal(g)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep" (click)="removeGoal(g.id)">Delete</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      } @else {
        <div class="card">
          <h2 class="card-title">Reflections</h2>
          @if (reflections().length === 0) { <p class="empty">No reflections yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Date</th><th>Type</th><th>Title</th><th>Description</th><th></th></tr></thead>
                <tbody>
                  @for (r of reflections(); track r.id) {
                    <tr>
                      <td>{{ r.date }}</td>
                      <td><span class="badge">{{ r.type.replace('_', ' ') }}</span></td>
                      <td class="font-medium">{{ r.title }}</td>
                      <td>{{ r.description || '—' }}</td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editRefl(r)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep" (click)="removeRefl(r.id)">Delete</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class GoalsComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly tab = signal<'goals' | 'reflections'>('goals');
  protected readonly showForm = signal(false);
  protected readonly editingGoalId = signal<string | null>(null);
  protected readonly editingReflId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly summary = signal<GoalsSummary | null>(null);
  protected readonly goals = signal<Goal[]>([]);
  protected readonly reflections = signal<DevelopmentReflection[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly goalForm = this.fb.group({
    title: ['', Validators.required],
    timeframe: ['monthly' as Goal['timeframe']],
    domain: ['financial' as Goal['domain']],
    targetValue: [null as number | null],
    unit: [''],
    targetDate: [''],
  });

  protected readonly reflForm = this.fb.group({
    date: [localDay(), Validators.required],
    type: ['achievement' as DevelopmentReflection['type']],
    title: ['', Validators.required],
    goalId: [''],
    description: [''],
  });

  constructor() {
    this.load();
  }

  load() {
    this.life.goalsSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.life.listGoals().subscribe({ next: (g) => this.goals.set(g) });
    this.life.listReflections().subscribe({ next: (r) => this.reflections.set(r) });
  }

  editGoal(g: Goal) {
    this.tab.set('goals');
    this.editingGoalId.set(g.id);
    this.goalForm.patchValue({
      title: g.title,
      timeframe: g.timeframe,
      domain: g.domain,
      targetValue: g.targetValue,
      unit: g.unit ?? '',
      targetDate: g.targetDate ?? '',
    });
    this.showForm.set(true);
  }

  editRefl(r: DevelopmentReflection) {
    this.tab.set('reflections');
    this.editingReflId.set(r.id);
    this.reflForm.patchValue({
      date: r.date,
      type: r.type,
      title: r.title,
      goalId: r.goalId ?? '',
      description: r.description ?? '',
    });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingGoalId.set(null);
    this.editingReflId.set(null);
    this.goalForm.reset({ timeframe: 'monthly', domain: 'financial' });
    this.reflForm.reset({ date: localDay(), type: 'achievement' });
  }

  submitGoal() {
    if (this.goalForm.invalid) return;
    const v = this.goalForm.getRawValue();
    this.saving.set(true);
    const payload = {
      title: v.title,
      timeframe: v.timeframe,
      domain: v.domain,
      targetValue: v.targetValue ? Number(v.targetValue) : null,
      unit: v.unit || null,
      targetDate: v.targetDate || null,
    };
    const id = this.editingGoalId();
    const req = id ? this.life.updateGoal(id, payload) : this.life.createGoal(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save goal.'));
      },
    });
  }

  submitReflection() {
    if (this.reflForm.invalid) return;
    const v = this.reflForm.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      type: v.type,
      title: v.title,
      goalId: v.goalId || null,
      description: v.description || null,
    };
    const id = this.editingReflId();
    const req = id ? this.life.updateReflection(id, payload) : this.life.createReflection(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  markAchieved(g: Goal) {
    const nextStatus = g.status === 'achieved' ? 'active' : 'achieved';
    this.life.updateGoal(g.id, { status: nextStatus }).subscribe({ next: () => this.load() });
  }

  removeGoal(id: string) {
    if (!confirm('Delete goal?')) return;
    this.life.removeGoal(id).subscribe({ next: () => this.load() });
  }
  removeRefl(id: string) {
    if (!confirm('Delete reflection?')) return;
    this.life.removeReflection(id).subscribe({ next: () => this.load() });
  }
}
