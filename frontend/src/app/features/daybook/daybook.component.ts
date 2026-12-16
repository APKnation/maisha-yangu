import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DaybookService } from '../../core/services/daybook.service';
import type { DaybookEntry, MoodRating, WeeklyInsight } from '../../core/models/daybook.model';
import { MOODS, errorText, localDay, money, tone, weekStart } from '../../core/util/format';

@Component({
  selector: 'app-daybook',
  imports: [ReactiveFormsModule],
  templateUrl: './daybook.component.html',
  styleUrl: './daybook.component.css',
})
export class DaybookComponent {
  private api = inject(DaybookService);
  private fb = inject(FormBuilder);

  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly moods = MOODS;
  protected readonly ratings: MoodRating[] = [1, 2, 3, 4, 5];
  protected readonly entries = signal<DaybookEntry[]>([]);
  protected readonly insight = signal<WeeklyInsight | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly week = signal(weekStart());
  protected readonly todayEntry = computed(() => this.entries().find((e) => e.date === localDay()));

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    mood: [3 as MoodRating, Validators.required],
    notes: ['', Validators.maxLength(2000)],
  });

  constructor() {
    this.load();
  }

  load() {
    this.api.list().subscribe({
      next: (e) => {
        this.entries.set(e);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorText(e, 'Failed to load entries.'));
        this.loading.set(false);
      },
    });
    this.loadWeek();
  }

  loadWeek() {
    this.api.weekly(this.week()).subscribe({
      next: (i) => this.insight.set(i),
      error: () => this.insight.set(null),
    });
  }

  changeWeek(value: string) {
    if (!value) return;
    this.week.set(value);
    this.loadWeek();
  }

  open(entry?: DaybookEntry) {
    this.error.set(null);
    this.editingId.set(entry?.id ?? null);
    this.form.reset({
      date: entry?.date ?? localDay(),
      mood: entry?.mood ?? 3,
      notes: entry?.notes ?? '',
    });
    this.showForm.set(true);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { date, mood, notes } = this.form.getRawValue();
    const dto = { date: date!, mood: mood!, notes: notes || null };
    const id = this.editingId();
    this.saving.set(true);
    (id ? this.api.update(id, dto) : this.api.create(dto)).subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save the entry.'));
      },
    });
  }

  remove(id: string) {
    if (!confirm('Delete this journal entry?')) return;
    this.api.remove(id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(errorText(e, 'Failed to delete the entry.')),
    });
  }
}
