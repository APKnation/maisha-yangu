import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import { LanguageService } from '../../core/services/language.service';
import {
  HOUSEHOLD_LOG_CATEGORIES,
  type HouseholdItem,
  type HouseholdItemCategory,
  type HouseholdLog,
  type HouseholdLogCategory,
  type HouseholdSummary,
} from '../../core/models/life.model';
import { errorText, localDay, money } from '../../core/util/format';

@Component({
  selector: 'app-household',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Food &amp; Household</h1>
          <p class="subtitle">Groceries, meals, cooking costs, water, electricity, cooking gas &amp; low-stock alerts</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'logs'" (click)="tab.set('logs')">{{ language.language() === 'sw' ? 'Rekodi' : 'Logs' }}</button>
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'items'" (click)="tab.set('items')">{{ language.language() === 'sw' ? 'Bidhaa (' + items().length + ')' : 'Inventory (' + items().length + ')' }}</button>
          <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">
            {{ showForm() ? (language.language() === 'sw' ? 'Ghairi' : 'Cancel') : language.language() === 'sw' ? (tab() === 'items' ? '+ Ongeza bidhaa' : '+ Ongeza rekodi') : (tab() === 'items' ? '+ Add item' : '+ Add log') }}
          </button>
        </div>
      </div>

      @if (error()) {
        <div class="alert" role="alert">{{ error() }}</div>
      }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card"><p class="stat-label">Total Household Cost</p><p class="stat-value">{{ money(summary()?.totalCost) }}</p></div>
        <div class="card"><p class="stat-label">Food &amp; Cooking</p><p class="stat-value">{{ money((summary()?.foodPurchaseCost ?? 0) + (summary()?.cookingCost ?? 0)) }}</p><p class="subtitle text-xs">{{ summary()?.mealsLogged ?? 0 }} meals logged</p></div>
        <div class="card"><p class="stat-label">Utilities (Water/Power/Gas)</p><p class="stat-value">{{ money(summary()?.utilitiesCost) }}</p></div>
        <div class="card"><p class="stat-label">Stock Alerts</p><p class="stat-value text-loss">{{ (summary()?.lowStockItems ?? 0) + (summary()?.outOfStockItems ?? 0) }}</p><p class="subtitle text-xs">{{ summary()?.outOfStockItems ?? 0 }} out of stock</p></div>
      </div>

      @if (showForm() && tab() === 'logs') {
        <div class="card">
          <h2 class="card-title">Log Food, Meal, or Utility</h2>
          <form class="space-y-4" [formGroup]="logForm" (ngSubmit)="submitLog()">
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                @for (c of logCategories; track c) { <option [value]="c">{{ c.replace('_', ' ') }}</option> }
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" placeholder="e.g. Rice 5kg, Lunch, LUKU" /></div>
            <div><label class="label">Cost (TSh)</label><input class="input" type="number" formControlName="cost" /></div>
            <div><label class="label">Quantity</label><input class="input" type="number" step="0.1" formControlName="quantity" /></div>
            <div>
              <label class="label">Link Inventory Item</label>
              <select class="input" formControlName="itemId">
                <option value="">None</option>
                @for (i of items(); track i.id) { <option [value]="i.id">{{ i.name }} ({{ i.quantity }} {{ i.unit }})</option> }
              </select>
            </div>
            <div class="flex items-center gap-2 pt-6">
              <input id="hh-fin" type="checkbox" formControlName="recordExpense" />
              <label for="hh-fin" class="caption-mono">Also record in Finance</label>
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingLogId() ? 'Update log' : '+ Save log') }}
            </button>
          </div>
        </form>
      </div>
      }

      @if (showForm() && tab() === 'items') {
        <div class="card">
          <h2 class="card-title">Add Household Item</h2>
          <form class="space-y-4" [formGroup]="itemForm" (ngSubmit)="submitItem()">
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div><label class="label">Name</label><input class="input" type="text" formControlName="name" placeholder="e.g. Cooking Gas, Sugar" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                <option value="food">food</option>
                <option value="cooking_gas">cooking_gas</option>
                <option value="cleaning">cleaning</option>
                <option value="toiletries">toiletries</option>
                <option value="utilities">utilities</option>
                <option value="other">other</option>
              </select>
            </div>
            <div><label class="label">Quantity</label><input class="input" type="number" step="0.1" formControlName="quantity" /></div>
            <div><label class="label">Unit</label><input class="input" type="text" formControlName="unit" placeholder="kg, liters, pcs" /></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingItemId() ? 'Update item' : '+ Save item') }}
            </button>
          </div>
        </form>
      </div>
      }

      @if (tab() === 'logs') {
        <div class="card">
          <h2 class="card-title">Household Logs</h2>
          @if (logs().length === 0) {
            <p class="empty">No household logs yet.</p>
          } @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Date</th><th>Category</th><th>Title</th><th class="num">Qty</th><th class="num">Cost</th><th></th></tr></thead>
                <tbody>
                  @for (l of logs(); track l.id) {
                    <tr>
                      <td>{{ l.date }}</td>
                      <td><span class="badge">{{ l.category.replace('_', ' ') }}</span></td>
                      <td>{{ l.title }}</td>
                      <td class="num">{{ l.quantity ?? '—' }} {{ l.unit ?? '' }}</td>
                      <td class="num">{{ money(l.cost) }}</td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editLog(l)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep inline-flex items-center gap-1" [disabled]="busyId() === l.id" (click)="removeLog(l.id)">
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
      } @else {
        <div class="card">
          <h2 class="card-title">Home Inventory</h2>
          @if (items().length === 0) {
            <p class="empty">No inventory items yet.</p>
          } @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Name</th><th>Category</th><th class="num">Stock</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  @for (i of items(); track i.id) {
                    <tr>
                      <td class="font-medium">{{ i.name }}</td>
                      <td>{{ i.category }}</td>
                      <td class="num">
                        <div class="inline-flex items-center gap-2">
                          <button type="button" class="link-plain" (click)="adjustQty(i, -1)">-</button>
                          <span>{{ i.quantity }} {{ i.unit }}</span>
                          <button type="button" class="link-plain" (click)="adjustQty(i, 1)">+</button>
                        </div>
                      </td>
                      <td><span class="badge" [class]="i.status !== 'in_stock' ? 'text-primary-deep' : 'text-primary'">{{ i.status.replace('_', ' ') }}</span></td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editItem(i)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep inline-flex items-center gap-1" [disabled]="busyId() === i.id" (click)="removeItem(i.id)">
                          @if (busyId() === i.id) { <span class="spinner"></span> }
                          {{ busyId() === i.id ? 'Deleting...' : 'Delete' }}
                        </button>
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
export class HouseholdComponent {
  protected readonly language = inject(LanguageService);
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly logCategories = HOUSEHOLD_LOG_CATEGORIES;
  protected readonly money = money;
  protected readonly tab = signal<'logs' | 'items'>('logs');
  protected readonly showForm = signal(false);
  protected readonly editingLogId = signal<string | null>(null);
  protected readonly editingItemId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly busyId = signal<string | null>(null);
  protected readonly summary = signal<HouseholdSummary | null>(null);
  protected readonly logs = signal<HouseholdLog[]>([]);
  protected readonly items = signal<HouseholdItem[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly logForm = this.fb.group({
    date: [localDay(), Validators.required],
    category: ['food_purchase' as HouseholdLogCategory, Validators.required],
    title: ['', Validators.required],
    cost: [0],
    quantity: [null as number | null],
    itemId: [''],
    recordExpense: [true],
  });

  protected readonly itemForm = this.fb.group({
    name: ['', Validators.required],
    category: ['food' as HouseholdItemCategory],
    quantity: [1, [Validators.required, Validators.min(0)]],
    unit: ['pieces'],
  });

  constructor() {
    this.load();
  }

  load() {
    this.life.householdSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.life.listHouseholdLogs().subscribe({ next: (l) => this.logs.set(l) });
    this.life.listHouseholdItems().subscribe({ next: (i) => this.items.set(i) });
  }

  editLog(l: HouseholdLog) {
    this.tab.set('logs');
    this.editingLogId.set(l.id);
    this.logForm.patchValue({
      date: l.date,
      category: l.category,
      title: l.title,
      cost: l.cost,
      quantity: l.quantity,
      itemId: l.itemId ?? '',
      recordExpense: false,
    });
    this.showForm.set(true);
  }

  editItem(i: HouseholdItem) {
    this.tab.set('items');
    this.editingItemId.set(i.id);
    this.itemForm.patchValue({
      name: i.name,
      category: i.category,
      quantity: i.quantity,
      unit: i.unit,
    });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingLogId.set(null);
    this.editingItemId.set(null);
    this.logForm.reset({ date: localDay(), category: 'food_purchase', cost: 0, itemId: '', recordExpense: true });
    this.itemForm.reset({ category: 'food', quantity: 1, unit: 'pieces' });
  }

  submitLog() {
    if (this.logForm.invalid) return;
    const v = this.logForm.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      category: v.category,
      title: v.title,
      cost: Number(v.cost ?? 0),
      quantity: v.quantity ? Number(v.quantity) : null,
      itemId: v.itemId || null,
      recordExpense: Boolean(v.recordExpense),
    };
    const id = this.editingLogId();
    const req = id ? this.life.updateHouseholdLog(id, payload) : this.life.createHouseholdLog(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save household log.'));
      },
    });
  }

  submitItem() {
    if (this.itemForm.invalid) return;
    const v = this.itemForm.getRawValue();
    this.saving.set(true);
    const payload = {
      name: v.name,
      category: v.category,
      quantity: Number(v.quantity),
      unit: v.unit || 'pieces',
    };
    const id = this.editingItemId();
    const req = id ? this.life.updateHouseholdItem(id, payload) : this.life.createHouseholdItem(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save item.'));
      },
    });
  }

  adjustQty(item: HouseholdItem, delta: number) {
    const next = Math.max(0, Number(item.quantity) + delta);
    this.life.updateHouseholdItem(item.id, { quantity: next }).subscribe({ next: () => this.load() });
  }

  removeLog(id: string) {
    if (!confirm('Delete this log?')) return;
    this.busyId.set(id);
    this.life.removeHouseholdLog(id).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: () => this.busyId.set(null),
    });
  }

  removeItem(id: string) {
    if (!confirm('Delete this item?')) return;
    this.busyId.set(id);
    this.life.removeHouseholdItem(id).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: () => this.busyId.set(null),
    });
  }
}
