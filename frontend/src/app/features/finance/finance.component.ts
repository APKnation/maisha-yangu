import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import {
  FINANCE_TYPES,
  type FinanceRecord,
  type FinanceRecordType,
  type FinanceSummary,
  type Goal,
} from '../../core/models/life.model';
import { errorText, localDay, money, tone } from '../../core/util/format';

@Component({
  selector: 'app-finance',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Financial Management</h1>
          <p class="subtitle">Track purchases, expenses, income, savings, bills, debts, loans &amp; transfers</p>
        </div>
        <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">
          {{ showForm() ? 'Cancel' : '+ New record' }}
        </button>
      </div>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card">
          <p class="stat-label">Net Cash Flow</p>
          <p class="stat-value" [class]="tone(summary()?.netCashFlow)">{{ money(summary()?.netCashFlow) }}</p>
        </div>
        <div class="card">
          <p class="stat-label">Income</p>
          <p class="stat-value text-gain">{{ money(summary()?.income) }}</p>
        </div>
        <div class="card">
          <p class="stat-label">Expenses &amp; Bills</p>
          <p class="stat-value text-loss">{{ money((summary()?.expenses ?? 0) + (summary()?.purchases ?? 0) + (summary()?.bills ?? 0)) }}</p>
        </div>
        <div class="card">
          <p class="stat-label">Savings · Poker Bankroll</p>
          <p class="stat-value">{{ money(summary()?.savings) }}</p>
          <p class="subtitle text-xs">Bankroll: {{ money(summary()?.bankrollBalance) }}</p>
        </div>
      </div>

      @if (showForm()) {
        <form class="card space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <h2 class="text-base font-normal text-ink">Add Financial Record</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label class="label">Date</label>
              <input class="input" type="date" formControlName="date" />
            </div>
            <div>
              <label class="label">Type</label>
              <select class="input capitalize" formControlName="type">
                @for (t of types; track t) {
                  <option [value]="t">{{ t }}</option>
                }
              </select>
            </div>
            <div>
              <label class="label">Title</label>
              <input class="input" type="text" formControlName="title" placeholder="e.g. Monthly Rent, Salary" />
            </div>
            <div>
              <label class="label">Amount (TSh)</label>
              <input class="input" type="number" step="0.01" formControlName="amount" />
            </div>
            <div>
              <label class="label">Method</label>
              <input class="input" type="text" formControlName="method" placeholder="cash, mpesa, bank" />
            </div>
            <div>
              <label class="label">Counterparty</label>
              <input class="input" type="text" formControlName="counterparty" placeholder="Merchant / Lender" />
            </div>
            <div>
              <label class="label">Linked Financial Goal</label>
              <select class="input" formControlName="goalId">
                <option value="">None</option>
                @for (g of goals(); track g.id) {
                  <option [value]="g.id">{{ g.title }}</option>
                }
              </select>
            </div>
            <div class="sm:col-span-2">
              <label class="label">Notes</label>
              <input class="input" type="text" formControlName="notes" />
            </div>
          </div>
          <div class="flex justify-end gap-2">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingId() ? 'Update record' : '+ Save record') }}
            </button>
          </div>
        </form>
      }

      <div class="card">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-bold">Transactions</h2>
          <select class="input w-auto" [value]="filterType()" (change)="onFilter($any($event.target).value)">
            <option value="">All types</option>
            @for (t of types; track t) {
              <option [value]="t">{{ t }}</option>
            }
          </select>
        </div>
        @if (records().length === 0) {
          <p class="empty">No financial records yet.</p>
        } @else {
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>Date</th><th>Type</th><th>Title</th><th>Status</th><th>Counterparty</th><th class="num">Amount</th><th></th>
                </tr>
              </thead>
              <tbody>
                @for (r of records(); track r.id) {
                  <tr>
                    <td>{{ r.date }}</td>
                    <td><span class="badge capitalize">{{ r.type }}</span></td>
                    <td>
                      <div class="font-medium">{{ r.title }}</div>
                      @if (r.linkedModule) {
                        <div class="text-xs text-ink-muted">From: {{ r.linkedModule }}</div>
                      }
                    </td>
                    <td>
                      <select class="input w-auto py-1 text-xs" [value]="r.status" (change)="updateStatus(r.id, $any($event.target).value)">
                        <option value="pending">pending</option>
                        <option value="completed">completed</option>
                        <option value="overdue">overdue</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                    <td>{{ r.counterparty || '—' }}</td>
                    <td class="num font-medium" [class]="r.type === 'income' || r.type === 'savings' ? 'text-primary' : ''">{{ money(r.amount) }}</td>
                    <td class="num space-x-3">
                      <button type="button" class="link-plain" (click)="edit(r)">Edit</button>
                      <button type="button" class="link-plain text-primary-deep inline-flex items-center gap-1" [disabled]="busyId() === r.id" (click)="remove(r.id)">
                        @if (busyId() === r.id) { <span class="spinner"></span> }
                        {{ busyId() === r.id ? 'Deleting...' : 'Delete' }}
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
export class FinanceComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly types = FINANCE_TYPES;
  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly summary = signal<FinanceSummary | null>(null);
  protected readonly records = signal<FinanceRecord[]>([]);
  protected readonly goals = signal<Goal[]>([]);
  protected readonly filterType = signal('');
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly busyId = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    type: ['expense' as FinanceRecordType, Validators.required],
    title: ['', [Validators.required, Validators.maxLength(150)]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    method: ['cash'],
    counterparty: [''],
    goalId: [''],
    notes: [''],
  });

  constructor() {
    this.load();
    this.life.listGoals().subscribe({ next: (g) => this.goals.set(g) });
  }

  load() {
    const params: Record<string, string> = {};
    if (this.filterType()) params['type'] = this.filterType();
    this.life.financeSummary().subscribe({
      next: (s) => this.summary.set(s),
      error: (e) => this.error.set(errorText(e, 'Failed to load finance summary.')),
    });
    this.life.listFinance(params).subscribe({
      next: (rows) => this.records.set(rows),
      error: (e) => this.error.set(errorText(e, 'Failed to load finance records.')),
    });
  }

  onFilter(type: string) {
    this.filterType.set(type);
    this.load();
  }

  edit(r: FinanceRecord) {
    this.editingId.set(r.id);
    this.form.patchValue({
      date: r.date,
      type: r.type,
      title: r.title,
      amount: r.amount,
      method: r.method ?? 'cash',
      counterparty: r.counterparty ?? '',
      notes: r.notes ?? '',
    });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form.reset({ date: localDay(), type: 'expense', method: 'cash', goalId: '' });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      type: v.type,
      title: v.title,
      amount: Number(v.amount),
      method: v.method || null,
      counterparty: v.counterparty || null,
      goalId: v.goalId || null,
      notes: v.notes || null,
    };
    const id = this.editingId();
    const req = id ? this.life.updateFinance(id, payload) : this.life.createFinance(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save record.'));
      },
    });
  }

  updateStatus(id: string, status: string) {
    this.life.updateFinance(id, { status }).subscribe({ next: () => this.load() });
  }

  remove(id: string) {
    if (!confirm('Delete this financial record?')) return;
    this.busyId.set(id);
    this.life.removeFinance(id).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: () => this.busyId.set(null),
    });
  }
}
