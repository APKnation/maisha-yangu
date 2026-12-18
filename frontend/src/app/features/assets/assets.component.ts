import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import type {
  Asset,
  AssetCategory,
  AssetMaintenance,
  AssetsSummary,
} from '../../core/models/life.model';
import { errorText, localDay, money } from '../../core/util/format';

@Component({
  selector: 'app-assets',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Asset Management</h1>
          <p class="subtitle">Devices, phones &amp; computers, furniture, land &amp; house, vehicles, damaged items &amp; maintenance</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'assets'" (click)="tab.set('assets')">Assets ({{ assets().length }})</button>
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'maintenance'" (click)="tab.set('maintenance')">Maintenance</button>
          <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">{{ showForm() ? 'Cancel' : '+ Add new' }}</button>
        </div>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card"><p class="stat-label">Total Current Value</p><p class="stat-value text-gain">{{ money(summary()?.totalCurrentValue) }}</p></div>
        <div class="card"><p class="stat-label">Purchase Value</p><p class="stat-value">{{ money(summary()?.totalPurchaseValue) }}</p></div>
        <div class="card"><p class="stat-label">Active · Damaged</p><p class="stat-value">{{ summary()?.activeAssets ?? 0 }} / {{ summary()?.damagedAssets ?? 0 }}</p></div>
        <div class="card"><p class="stat-label">Maintenance Cost</p><p class="stat-value">{{ money(summary()?.totalMaintenanceCost) }}</p></div>
      </div>

      @if (showForm() && tab() === 'assets') {
        <form class="card space-y-4" [formGroup]="assetForm" (ngSubmit)="submitAsset()">
          <h2 class="text-base font-normal text-ink">Add Asset</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Name</label><input class="input" type="text" formControlName="name" placeholder="e.g. MacBook Pro, Plot, Car" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                <option value="device_equipment">device_equipment</option><option value="phone_computer">phone_computer</option>
                <option value="furniture">furniture</option><option value="land_house">land_house</option>
                <option value="vehicle">vehicle</option><option value="other">other</option>
              </select>
            </div>
            <div>
              <label class="label">Status</label>
              <select class="input" formControlName="status">
                <option value="active">active</option><option value="damaged">damaged</option>
                <option value="in_repair">in_repair</option><option value="disposed">disposed</option>
              </select>
            </div>
            <div><label class="label">Purchase Value (TSh)</label><input class="input" type="number" formControlName="purchaseValue" /></div>
            <div><label class="label">Current Value (TSh)</label><input class="input" type="number" formControlName="currentValue" /></div>
            <div class="flex items-center gap-2 pt-6">
              <input id="as-fin" type="checkbox" formControlName="recordPurchase" />
              <label for="as-fin" class="text-sm">Record purchase in Finance</label>
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingAssetId() ? 'Update asset' : '+ Save asset') }}
            </button>
          </div>
        </form>
      }

      @if (showForm() && tab() === 'maintenance') {
        <form class="card space-y-4" [formGroup]="maintForm" (ngSubmit)="submitMaint()">
          <h2 class="text-base font-normal text-ink">Log Asset Maintenance</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label class="label">Asset</label>
              <select class="input" formControlName="assetId">
                @for (a of assets(); track a.id) { <option [value]="a.id">{{ a.name }}</option> }
              </select>
            </div>
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div><label class="label">Description</label><input class="input" type="text" formControlName="description" /></div>
            <div><label class="label">Cost (TSh)</label><input class="input" type="number" formControlName="cost" /></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingMaintId() ? 'Update maintenance' : '+ Save maintenance') }}
            </button>
          </div>
        </form>
      }

      @if (tab() === 'assets') {
        <div class="card">
          <h2 class="card-title">Owned Assets</h2>
          @if (assets().length === 0) { <p class="empty">No assets recorded yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Name</th><th>Category</th><th>Status</th><th class="num">Purchase</th><th class="num">Current Value</th><th></th></tr></thead>
                <tbody>
                  @for (a of assets(); track a.id) {
                    <tr>
                      <td class="font-medium">{{ a.name }}</td>
                      <td><span class="badge">{{ a.category.replace('_', ' ') }}</span></td>
                      <td>
                        <select class="input w-auto py-1 text-xs" [value]="a.status" (change)="updateAssetStatus(a.id, $any($event.target).value)">
                          <option value="active">active</option>
                          <option value="damaged">damaged</option>
                          <option value="in_repair">in_repair</option>
                          <option value="disposed">disposed</option>
                        </select>
                      </td>
                      <td class="num">{{ money(a.purchaseValue) }}</td>
                      <td class="num font-medium">{{ money(a.currentValue) }}</td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editAsset(a)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep" (click)="removeAsset(a.id)">Delete</button>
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
          <h2 class="card-title">Maintenance Logs</h2>
          @if (maintenance().length === 0) { <p class="empty">No maintenance logs yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Date</th><th>Description</th><th>Status</th><th class="num">Cost</th><th></th></tr></thead>
                <tbody>
                  @for (m of maintenance(); track m.id) {
                    <tr>
                      <td>{{ m.date }}</td>
                      <td>{{ m.description }}</td>
                      <td class="capitalize">{{ m.status }}</td>
                      <td class="num">{{ money(m.cost) }}</td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editMaint(m)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep" (click)="removeMaint(m.id)">Delete</button>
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
export class AssetsComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly money = money;
  protected readonly tab = signal<'assets' | 'maintenance'>('assets');
  protected readonly showForm = signal(false);
  protected readonly editingAssetId = signal<string | null>(null);
  protected readonly editingMaintId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly summary = signal<AssetsSummary | null>(null);
  protected readonly assets = signal<Asset[]>([]);
  protected readonly maintenance = signal<AssetMaintenance[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly assetForm = this.fb.group({
    name: ['', Validators.required],
    category: ['device_equipment' as AssetCategory],
    status: ['active' as Asset['status']],
    purchaseValue: [0],
    currentValue: [0],
    recordPurchase: [false],
  });

  protected readonly maintForm = this.fb.group({
    assetId: ['', Validators.required],
    date: [localDay(), Validators.required],
    description: ['', Validators.required],
    cost: [0],
  });

  constructor() {
    this.load();
  }

  load() {
    this.life.assetsSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.life.listAssets().subscribe({ next: (a) => this.assets.set(a) });
    this.life.listAssetMaintenance().subscribe({ next: (m) => this.maintenance.set(m) });
  }

  editAsset(a: Asset) {
    this.tab.set('assets');
    this.editingAssetId.set(a.id);
    this.assetForm.patchValue({
      name: a.name,
      category: a.category,
      status: a.status,
      purchaseValue: a.purchaseValue,
      currentValue: a.currentValue,
      recordPurchase: false,
    });
    this.showForm.set(true);
  }

  editMaint(m: AssetMaintenance) {
    this.tab.set('maintenance');
    this.editingMaintId.set(m.id);
    this.maintForm.patchValue({ assetId: m.assetId, date: m.date, description: m.description, cost: m.cost });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingAssetId.set(null);
    this.editingMaintId.set(null);
    this.assetForm.reset({ category: 'device_equipment', status: 'active', purchaseValue: 0, currentValue: 0, recordPurchase: false });
    this.maintForm.reset({ date: localDay(), cost: 0 });
  }

  submitAsset() {
    if (this.assetForm.invalid) return;
    const v = this.assetForm.getRawValue();
    this.saving.set(true);
    const payload = {
      name: v.name,
      category: v.category,
      status: v.status,
      purchaseValue: Number(v.purchaseValue ?? 0),
      currentValue: Number(v.currentValue ?? 0),
      recordPurchase: Boolean(v.recordPurchase),
    };
    const id = this.editingAssetId();
    const req = id ? this.life.updateAsset(id, payload) : this.life.createAsset(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save asset.'));
      },
    });
  }

  submitMaint() {
    if (this.maintForm.invalid) return;
    const v = this.maintForm.getRawValue();
    this.saving.set(true);
    const payload = {
      assetId: v.assetId,
      date: v.date,
      description: v.description,
      cost: Number(v.cost ?? 0),
      recordExpense: true,
    };
    const id = this.editingMaintId();
    const req = id ? this.life.updateAssetMaintenance(id, payload) : this.life.createAssetMaintenance(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  updateAssetStatus(id: string, status: string) {
    this.life.updateAsset(id, { status }).subscribe({ next: () => this.load() });
  }

  removeAsset(id: string) {
    if (!confirm('Delete asset?')) return;
    this.life.removeAsset(id).subscribe({ next: () => this.load() });
  }
  removeMaint(id: string) {
    if (!confirm('Delete maintenance log?')) return;
    this.life.removeAssetMaintenance(id).subscribe({ next: () => this.load() });
  }
}
