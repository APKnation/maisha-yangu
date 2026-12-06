import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BankrollService } from '../../core/services/bankroll.service';
import { BankrollTransaction, TransactionCategory, TRANSACTION_CATEGORIES } from '../../core/models/bankroll.model';

@Component({
  selector: 'app-bankroll',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './bankroll.component.html',
  styleUrl: './bankroll.component.css',
})
export class BankrollComponent {
  private bankrollSvc = inject(BankrollService);
  private fb = inject(FormBuilder);

  protected readonly balance = signal<number | null>(null);
  protected readonly transactions = signal<BankrollTransaction[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly showForm = signal(false);
  protected readonly activeForm = signal<'deposit' | 'withdrawal'>('deposit');

  protected readonly categories = TRANSACTION_CATEGORIES;

  protected readonly withdrawalCategories: TransactionCategory[] = [
    'purchase',
    'service',
    'cash_out',
    'other',
  ];

  protected readonly activeFormGroup = computed(() =>
    this.activeForm() === 'deposit' ? this.depositForm : this.withdrawalForm
  );

  protected formControl(name: string) {
    return (this.activeFormGroup() as any).get(name);
  }

  protected readonly depositForm = this.fb.group({
    date: [new Date().toISOString().split('T')[0], Validators.required],
    amount: ['', [Validators.required, Validators.min(0.01)]],
    method: ['card'],
    notes: [''],
  });

  protected readonly withdrawalForm = this.fb.group({
    date: [new Date().toISOString().split('T')[0], Validators.required],
    amount: ['', [Validators.required, Validators.min(0.01)]],
    category: ['purchase', Validators.required],
    method: ['cash'],
    notes: [''],
  });

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.bankrollSvc.balance().subscribe({
      next: (b) => this.balance.set(b.balance),
      error: () => this.balance.set(null),
    });
    this.bankrollSvc.list().subscribe({
      next: (t) => this.transactions.set(t.sort((a, b) => (a.date < b.date ? 1 : -1))),
      error: () => this.error.set('Failed to load transactions.'),
      complete: () => this.loading.set(false),
    });
  }

  submit(kind: 'deposit' | 'withdrawal') {
    const form = kind === 'deposit' ? this.depositForm : this.withdrawalForm;
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }
    const obs =
      kind === 'deposit'
        ? this.bankrollSvc.deposit(form.value as any)
        : this.bankrollSvc.withdrawal(form.value as any);
    obs.subscribe({
      next: () => {
        form.reset({
          date: new Date().toISOString().split('T')[0],
          amount: '',
          method: kind === 'deposit' ? 'card' : 'cash',
          notes: '',
          ...(kind === 'withdrawal' && { category: 'purchase' }),
        });
        this.showForm.set(false);
        this.load();
      },
      error: () => this.error.set(`Failed to record ${kind}.`),
    });
  }

  remove(id: string) {
    if (!confirm('Remove this transaction?')) return;
    this.bankrollSvc.remove(id).subscribe({
      next: () => this.transactions.set(this.transactions().filter((t) => t.id !== id)),
      error: () => this.error.set('Failed to remove transaction.'),
    });
  }

  protected readonly typeBadge = (t: string) =>
    t === 'deposit' ? 'bg-poker-light text-poker-dark' : 'bg-red-50 text-red-600';

  protected readonly categoryBadge = (category: TransactionCategory | null) => {
    const info = category ? this.categories[category] : this.categories['other'];
    return info ? info.color : this.categories['other'].color;
  };
}
