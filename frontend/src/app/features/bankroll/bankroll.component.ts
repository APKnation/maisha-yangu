import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BankrollService } from '../../core/services/bankroll.service';
import {
  BalanceResponse,
  BankrollTransaction,
  TransactionCategory,
  TRANSACTION_CATEGORIES,
  TxType,
} from '../../core/models/bankroll.model';
import { errorText, localDay, money, tone } from '../../core/util/format';

@Component({
  selector: 'app-bankroll',
  imports: [ReactiveFormsModule],
  templateUrl: './bankroll.component.html',
  styleUrl: './bankroll.component.css',
})
export class BankrollComponent {
  private api = inject(BankrollService);
  private fb = inject(FormBuilder);

  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly categories = TRANSACTION_CATEGORIES;
  protected readonly withdrawalCategories: TransactionCategory[] = ['purchase', 'service', 'cash_out', 'other'];
  protected readonly balance = signal<BalanceResponse | null>(null);
  protected readonly transactions = signal<BankrollTransaction[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showForm = signal(false);
  protected readonly kind = signal<TxType>('deposit');

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    category: ['purchase' as TransactionCategory],
    method: ['card', Validators.maxLength(50)],
    notes: ['', Validators.maxLength(1000)],
  });

  constructor() {
    this.load();
  }

  load() {
    this.api.balance().subscribe({
      next: (b) => this.balance.set(b),
      error: (e) => {
        this.balance.set(null);
        this.error.set(errorText(e, 'Balance is unavailable.'));
      },
    });
    this.api.list().subscribe({
      next: (t) => {
        this.transactions.set(t);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(errorText(e, 'Failed to load transactions.'));
        this.loading.set(false);
      },
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { category, amount, date, method, notes } = this.form.getRawValue();
    const dto = { date: date!, amount: amount!, method: method || null, notes: notes || null };
    const request =
      this.kind() === 'deposit' ? this.api.deposit(dto) : this.api.withdrawal({ ...dto, category });
    this.saving.set(true);
    this.error.set(null);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.form.reset({ date: localDay(), category: 'purchase', method: 'card', notes: '' });
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to record the transaction.'));
      },
    });
  }

  remove(id: string) {
    if (!confirm('Remove this transaction?')) return;
    this.api.remove(id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(errorText(e, 'Failed to remove the transaction.')),
    });
  }
}
