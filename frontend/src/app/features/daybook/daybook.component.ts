import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DaybookService } from '../../core/services/daybook.service';
import type { DaybookEntry, WeeklyInsight } from '../../core/models/daybook.model';

@Component({
  selector: 'app-daybook',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './daybook.component.html',
  styleUrl: './daybook.component.css',
})
export class DaybookComponent {
  private daybookSvc = inject(DaybookService);
  private fb = inject(FormBuilder);

  protected readonly entries = signal<DaybookEntry[]>([]);
  protected readonly insight = signal<WeeklyInsight | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly showForm = signal(false);

  protected readonly weekStart = signal(new Date().toISOString().split('T')[0]);

  protected readonly form = this.fb.group({
    date: [new Date().toISOString().split('T')[0], Validators.required],
    mood: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
    notes: [''],
  });

  protected readonly moodLabels: Record<number, string> = {
    1: 'Terrible',
    2: 'Bad',
    3: 'Neutral',
    4: 'Good',
    5: 'Great',
  };

  protected readonly moodColors: Record<number, string> = {
    1: 'bg-red-500',
    2: 'bg-orange-400',
    3: 'bg-yellow-400',
    4: 'bg-poker-main',
    5: 'bg-poker-light',
  };

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.daybookSvc.list().subscribe({
      next: (e) => this.entries.set(e.sort((a, b) => (a.date < b.date ? 1 : -1))),
      error: () => this.error.set('Failed to load entries.'),
      complete: () => this.loading.set(false),
    });
    this.daybookSvc.weekly(this.weekStart()).subscribe({
      next: (i) => this.insight.set(i),
      error: () => this.insight.set(null),
    });
  }

  protected readonly today = new Date().toISOString().split('T')[0];

  protected readonly entryForToday = computed(() =>
    this.entries().find((e) => e.date === this.today)
  );

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.daybookSvc.create(this.form.value as any).subscribe({
      next: () => {
        this.form.reset({ date: new Date().toISOString().split('T')[0], mood: 3, notes: '' });
        this.showForm.set(false);
        this.load();
      },
      error: () => this.error.set('Failed to save entry.'),
    });
  }

  remove(id: string) {
    if (!confirm('Delete this journal entry?')) return;
    this.daybookSvc.remove(id).subscribe({
      next: () => this.entries.set(this.entries().filter((e) => e.id !== id)),
      error: () => this.error.set('Failed to delete entry.'),
    });
  }

  protected readonly moodEmoji = (m: number) => ({
    1: '😞',
    2: '😐',
    3: '🙂',
    4: '😊',
    5: '😄',
  }[m] || '🙂');

  protected insightData() {
    return this.insight();
  }

  protected trendClass(t: string | null) {
    switch (t) {
      case 'improving': return 'text-poker-main trend-up';
      case 'declining': return 'text-red-500 trend-down';
      default: return 'text-poker-medium trend-neutral';
    }
  }
}
