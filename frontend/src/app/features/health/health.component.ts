import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import {
  HEALTH_CATEGORIES,
  type Goal,
  type HealthCategory,
  type HealthLog,
  type HealthSummary,
} from '../../core/models/life.model';
import { errorText, localDay, money } from '../../core/util/format';

@Component({
  selector: 'app-health',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Health &amp; Wellness</h1>
          <p class="subtitle">Exercise, sleep &amp; wake times, water intake, weight, hospital visits &amp; medications</p>
        </div>
        <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">
          {{ showForm() ? 'Cancel' : '+ Log health entry' }}
        </button>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card">
          <p class="stat-label">Workouts</p>
          <p class="stat-value">{{ summary()?.workoutsCount ?? 0 }}</p>
          <p class="subtitle text-xs">{{ summary()?.totalExerciseMinutes ?? 0 }} min total</p>
        </div>
        <div class="card">
          <p class="stat-label">Water Intake</p>
          <p class="stat-value">{{ summary()?.waterIntakeLiters ?? 0 }} L</p>
        </div>
        <div class="card">
          <p class="stat-label">Avg Sleep · Weight</p>
          <p class="stat-value">{{ summary()?.averageSleepHours ?? '—' }} hrs</p>
          <p class="subtitle text-xs">Latest weight: {{ summary()?.latestWeightKg ?? '—' }} kg</p>
        </div>
        <div class="card">
          <p class="stat-label">Medical Cost</p>
          <p class="stat-value">{{ money(summary()?.totalCost) }}</p>
          <p class="subtitle text-xs">{{ summary()?.hospitalAppointments ?? 0 }} appointments</p>
        </div>
      </div>

      @if (showForm()) {
        <form class="card space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <h2 class="text-base font-normal text-ink">New Health Entry</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                @for (c of categories; track c) { <option [value]="c">{{ c.replace('_', ' ') }}</option> }
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" placeholder="e.g. Morning Run, Sleep, Checkup" /></div>
            <div><label class="label">Value (min / hrs / L / kg)</label><input class="input" type="number" step="0.1" formControlName="value" /></div>
            <div><label class="label">Unit</label><input class="input" type="text" formControlName="unit" placeholder="minutes, hours, liters, kg" /></div>
            <div><label class="label">Cost (TSh)</label><input class="input" type="number" formControlName="cost" /></div>
            <div>
              <label class="label">Body Condition</label>
              <select class="input" formControlName="bodyCondition">
                <option value="">Select</option>
                <option value="great">great</option><option value="good">good</option>
                <option value="fair">fair</option><option value="poor">poor</option><option value="sick">sick</option>
              </select>
            </div>
            <div>
              <label class="label">Linked Health Goal</label>
              <select class="input" formControlName="goalId">
                <option value="">None</option>
                @for (g of goals(); track g.id) { <option [value]="g.id">{{ g.title }}</option> }
              </select>
            </div>
            <div class="flex items-center gap-2 pt-6">
              <input id="hl-fin" type="checkbox" formControlName="recordExpense" />
              <label for="hl-fin" class="text-sm">Record cost in Finance</label>
            </div>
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
        <h2 class="card-title">Health Logs</h2>
        @if (logs().length === 0) {
          <p class="empty">No health logs yet.</p>
        } @else {
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Date</th><th>Category</th><th>Title</th><th class="num">Value</th><th class="num">Cost</th><th></th></tr></thead>
              <tbody>
                @for (l of logs(); track l.id) {
                  <tr>
                    <td>{{ l.date }}</td>
                    <td><span class="badge">{{ l.category.replace('_', ' ') }}</span></td>
                    <td>{{ l.title }}</td>
                    <td class="num">{{ l.value ?? '—' }} {{ l.unit ?? '' }}</td>
                    <td class="num">{{ money(l.cost) }}</td>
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
export class HealthComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly categories = HEALTH_CATEGORIES;
  protected readonly money = money;
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly busyId = signal<string | null>(null);
  protected readonly summary = signal<HealthSummary | null>(null);
  protected readonly logs = signal<HealthLog[]>([]);
  protected readonly goals = signal<Goal[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    category: ['exercise' as HealthCategory, Validators.required],
    title: ['', Validators.required],
    value: [null as number | null],
    unit: ['minutes'],
    cost: [0],
    bodyCondition: [''],
    goalId: [''],
    recordExpense: [false],
  });

  constructor() {
    this.load();
    this.life.listGoals().subscribe({ next: (g) => this.goals.set(g) });
  }

  load() {
    this.life.healthSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.life.listHealth().subscribe({ next: (l) => this.logs.set(l) });
  }

  edit(l: HealthLog) {
    this.editingId.set(l.id);
    this.form.patchValue({
      date: l.date,
      category: l.category,
      title: l.title,
      value: l.value,
      unit: l.unit ?? 'minutes',
      cost: l.cost,
      bodyCondition: l.bodyCondition ?? '',
      recordExpense: false,
    });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form.reset({ date: localDay(), category: 'exercise', unit: 'minutes', cost: 0, recordExpense: false });
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      category: v.category,
      title: v.title,
      value: v.value ? Number(v.value) : null,
      unit: v.unit || null,
      cost: Number(v.cost ?? 0),
      bodyCondition: v.bodyCondition || null,
      goalId: v.goalId || null,
      recordExpense: Boolean(v.recordExpense),
    };
    const id = this.editingId();
    const req = id ? this.life.updateHealth(id, payload) : this.life.createHealth(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save health entry.'));
      },
    });
  }

  remove(id: string) {
    if (!confirm('Delete this health entry?')) return;
    this.busyId.set(id);
    this.life.removeHealth(id).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: () => this.busyId.set(null),
    });
  }
}
