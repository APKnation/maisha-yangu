import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import {
  TRANSPORT_CATEGORIES,
  type Asset,
  type TransportCategory,
  type TransportLog,
  type TransportSummary,
  type VehicleType,
} from '../../core/models/life.model';
import { errorText, localDay, money } from '../../core/util/format';

@Component({
  selector: 'app-transport',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Transport &amp; Travel</h1>
          <p class="subtitle">Fares, fuel, parking, trips, distance &amp; vehicle maintenance</p>
        </div>
        <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">
          {{ showForm() ? 'Cancel' : '+ Add transport log' }}
        </button>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card"><p class="stat-label">Total Transport Cost</p><p class="stat-value">{{ money(summary()?.totalCost) }}</p></div>
        <div class="card"><p class="stat-label">Fuel Cost</p><p class="stat-value">{{ money(summary()?.fuelCost) }}</p><p class="subtitle text-xs">{{ summary()?.totalFuelLiters ?? 0 }} L</p></div>
        <div class="card"><p class="stat-label">Distance Traveled</p><p class="stat-value">{{ summary()?.totalDistanceKm ?? 0 }} km</p></div>
        <div class="card"><p class="stat-label">Fares · Maintenance</p><p class="stat-value">{{ money(summary()?.fareCost) }}</p><p class="subtitle text-xs">Maint: {{ money(summary()?.maintenanceCost) }}</p></div>
      </div>

      @if (showForm()) {
        <form class="card space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <h2 class="text-base font-normal text-ink">Log Transport / Trip</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                @for (c of categories; track c) { <option [value]="c">{{ c.replace('_', ' ') }}</option> }
              </select>
            </div>
            <div>
              <label class="label">Vehicle</label>
              <select class="input" formControlName="vehicleType">
                <option value="car">car</option><option value="motorcycle">motorcycle</option>
                <option value="bus">bus</option><option value="boda">boda</option>
                <option value="walk">walk</option><option value="other">other</option>
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" placeholder="e.g. Fuel Top-up, City Trip" /></div>
            <div><label class="label">Distance (km)</label><input class="input" type="number" step="0.1" formControlName="distanceKm" /></div>
            <div><label class="label">Cost (TSh)</label><input class="input" type="number" formControlName="cost" /></div>
            <div>
              <label class="label">Linked Vehicle Asset</label>
              <select class="input" formControlName="assetId">
                <option value="">None</option>
                @for (a of vehicles(); track a.id) { <option [value]="a.id">{{ a.name }}</option> }
              </select>
            </div>
            <div class="flex items-center gap-2 pt-6">
              <input id="tr-fin" type="checkbox" formControlName="recordExpense" />
              <label for="tr-fin" class="text-sm">Record cost in Finance</label>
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
        <h2 class="card-title">Transport History</h2>
        @if (logs().length === 0) { <p class="empty">No transport logs yet.</p> }
        @else {
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Date</th><th>Category</th><th>Vehicle</th><th>Title</th><th class="num">Distance</th><th class="num">Cost</th><th></th></tr></thead>
              <tbody>
                @for (l of logs(); track l.id) {
                  <tr>
                    <td>{{ l.date }}</td>
                    <td><span class="badge">{{ l.category.replace('_', ' ') }}</span></td>
                    <td class="capitalize">{{ l.vehicleType }}</td>
                    <td>{{ l.title }}</td>
                    <td class="num">{{ l.distanceKm }} km</td>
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
export class TransportComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly categories = TRANSPORT_CATEGORIES;
  protected readonly money = money;
  protected readonly showForm = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly busyId = signal<string | null>(null);
  protected readonly summary = signal<TransportSummary | null>(null);
  protected readonly logs = signal<TransportLog[]>([]);
  protected readonly vehicles = signal<Asset[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    date: [localDay(), Validators.required],
    category: ['fare' as TransportCategory, Validators.required],
    vehicleType: ['car' as VehicleType],
    title: ['', Validators.required],
    distanceKm: [0],
    cost: [0],
    assetId: [''],
    recordExpense: [true],
  });

  constructor() {
    this.load();
    this.life.listAssets().subscribe({
      next: (assets) => this.vehicles.set(assets.filter((a) => a.category === 'vehicle')),
    });
  }

  load() {
    this.life.transportSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.life.listTransport().subscribe({ next: (l) => this.logs.set(l) });
  }

  edit(l: TransportLog) {
    this.editingId.set(l.id);
    this.form.patchValue({
      date: l.date,
      category: l.category,
      vehicleType: l.vehicleType,
      title: l.title,
      distanceKm: l.distanceKm,
      cost: l.cost,
      assetId: l.assetId ?? '',
      recordExpense: false,
    });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form.reset({ date: localDay(), category: 'fare', vehicleType: 'car', distanceKm: 0, cost: 0, recordExpense: true });
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      category: v.category,
      vehicleType: v.vehicleType,
      title: v.title,
      distanceKm: Number(v.distanceKm ?? 0),
      cost: Number(v.cost ?? 0),
      assetId: v.assetId || null,
      recordExpense: Boolean(v.recordExpense),
    };
    const id = this.editingId();
    const req = id ? this.life.updateTransport(id, payload) : this.life.createTransport(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save transport log.'));
      },
    });
  }

  remove(id: string) {
    if (!confirm('Delete this transport log?')) return;
    this.busyId.set(id);
    this.life.removeTransport(id).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: () => this.busyId.set(null),
    });
  }
}
