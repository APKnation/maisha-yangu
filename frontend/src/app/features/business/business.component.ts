import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import type {
  BusinessActivity,
  BusinessActivityType,
  BusinessClient,
  BusinessProject,
  ProfitLossSummary,
} from '../../core/models/life.model';
import { errorText, localDay, money, tone } from '../../core/util/format';

@Component({
  selector: 'app-business',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="page-title">Work &amp; Business</h1>
          <p class="subtitle">Clients, projects, tasks, sales, purchases, payments &amp; profit/loss</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'activities'" (click)="tab.set('activities')">Activities</button>
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'projects'" (click)="tab.set('projects')">Projects ({{ projects().length }})</button>
          <button type="button" class="btn-sm" [class.btn-primary]="tab() === 'clients'" (click)="tab.set('clients')">Clients ({{ clients().length }})</button>
          <button type="button" class="btn-primary" (click)="showForm() ? cancelEdit() : showForm.set(true)">{{ showForm() ? 'Cancel' : '+ Add new' }}</button>
        </div>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="card"><p class="stat-label">Net Business Profit</p><p class="stat-value" [class]="tone(pl()?.netProfit)">{{ money(pl()?.netProfit) }}</p></div>
        <div class="card"><p class="stat-label">Sales · Payments</p><p class="stat-value text-gain">{{ money(pl()?.totalSales) }}</p><p class="subtitle text-xs">Received: {{ money(pl()?.paymentsReceived) }}</p></div>
        <div class="card"><p class="stat-label">Purchases</p><p class="stat-value text-loss">{{ money(pl()?.businessPurchases) }}</p></div>
        <div class="card"><p class="stat-label">Projects · Work Time</p><p class="stat-value">{{ pl()?.ongoingProjects ?? 0 }} ongoing</p><p class="subtitle text-xs">{{ pl()?.totalWorkMinutes ?? 0 }} min · {{ pl()?.completedTasks ?? 0 }} tasks</p></div>
      </div>

      @if (showForm() && tab() === 'activities') {
        <form class="card space-y-4" [formGroup]="actForm" (ngSubmit)="submitActivity()">
          <h2 class="text-base font-normal text-ink">Log Business Activity</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Type</label>
              <select class="input" formControlName="type">
                <option value="task">task</option><option value="sale">sale</option>
                <option value="purchase">purchase</option><option value="payment_received">payment_received</option>
                <option value="work_log">work_log</option>
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" /></div>
            <div><label class="label">Amount (TSh)</label><input class="input" type="number" formControlName="amount" /></div>
            <div><label class="label">Work Minutes</label><input class="input" type="number" formControlName="durationMinutes" /></div>
            <div>
              <label class="label">Project</label>
              <select class="input" formControlName="projectId">
                <option value="">None</option>
                @for (p of projects(); track p.id) { <option [value]="p.id">{{ p.title }}</option> }
              </select>
            </div>
            <div class="flex items-center gap-2"><input id="bz-fin" type="checkbox" formControlName="recordFinance" /><label for="bz-fin" class="text-sm">Sync to Finance</label></div>
            <div class="flex items-center gap-2"><input id="bz-time" type="checkbox" formControlName="recordTime" /><label for="bz-time" class="text-sm">Sync to Time</label></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingActId() ? 'Update activity' : '+ Save') }}
            </button>
          </div>
        </form>
      }

      @if (showForm() && tab() === 'projects') {
        <form class="card space-y-4" [formGroup]="projForm" (ngSubmit)="submitProject()">
          <h2 class="text-base font-normal text-ink">New Project</h2>
          <div class="grid gap-4 sm:grid-cols-3">
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" /></div>
            <div>
              <label class="label">Client</label>
              <select class="input" formControlName="clientId">
                <option value="">None</option>
                @for (c of clients(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
              </select>
            </div>
            <div><label class="label">Budget (TSh)</label><input class="input" type="number" formControlName="budget" /></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingProjId() ? 'Update project' : '+ Save project') }}
            </button>
          </div>
        </form>
      }

      @if (showForm() && tab() === 'clients') {
        <form class="card space-y-4" [formGroup]="clientForm" (ngSubmit)="submitClient()">
          <h2 class="text-base font-normal text-ink">New Client</h2>
          <div class="grid gap-4 sm:grid-cols-3">
            <div><label class="label">Name</label><input class="input" type="text" formControlName="name" /></div>
            <div><label class="label">Phone</label><input class="input" type="text" formControlName="phone" /></div>
            <div><label class="label">Company</label><input class="input" type="text" formControlName="company" /></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : (editingClientId() ? 'Update client' : '+ Save client') }}
            </button>
          </div>
        </form>
      }

      @if (tab() === 'activities') {
        <div class="card">
          <h2 class="card-title">Business Activities</h2>
          @if (activities().length === 0) { <p class="empty">No business activities yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Date</th><th>Type</th><th>Title</th><th class="num">Minutes</th><th class="num">Amount</th><th></th></tr></thead>
                <tbody>
                  @for (a of activities(); track a.id) {
                    <tr>
                      <td>{{ a.date }}</td>
                      <td><span class="badge">{{ a.type.replace('_', ' ') }}</span></td>
                      <td>{{ a.title }}</td>
                      <td class="num">{{ a.durationMinutes }}</td>
                      <td class="num">{{ money(a.amount) }}</td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editActivity(a)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep" (click)="removeActivity(a.id)">Delete</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      } @else if (tab() === 'projects') {
        <div class="card">
          <h2 class="card-title">Projects</h2>
          @if (projects().length === 0) { <p class="empty">No projects yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Title</th><th>Status</th><th class="num">Budget</th><th></th></tr></thead>
                <tbody>
                  @for (p of projects(); track p.id) {
                    <tr>
                      <td class="font-medium">{{ p.title }}</td>
                      <td>
                        <select class="input w-auto py-1 text-xs" [value]="p.status" (change)="updateProjectStatus(p.id, $any($event.target).value)">
                          <option value="planned">planned</option>
                          <option value="ongoing">ongoing</option>
                          <option value="completed">completed</option>
                          <option value="on_hold">on_hold</option>
                        </select>
                      </td>
                      <td class="num">{{ money(p.budget) }}</td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editProject(p)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep" (click)="removeProject(p.id)">Delete</button>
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
          <h2 class="card-title">Clients</h2>
          @if (clients().length === 0) { <p class="empty">No clients yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Name</th><th>Company</th><th>Phone</th><th></th></tr></thead>
                <tbody>
                  @for (c of clients(); track c.id) {
                    <tr>
                      <td class="font-medium">{{ c.name }}</td>
                      <td>{{ c.company || '—' }}</td>
                      <td>{{ c.phone || '—' }}</td>
                      <td class="num space-x-3">
                        <button type="button" class="link-plain" (click)="editClient(c)">Edit</button>
                        <button type="button" class="link-plain text-primary-deep" (click)="removeClient(c.id)">Delete</button>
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
export class BusinessComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly money = money;
  protected readonly tone = tone;
  protected readonly tab = signal<'activities' | 'projects' | 'clients'>('activities');
  protected readonly showForm = signal(false);
  protected readonly editingActId = signal<string | null>(null);
  protected readonly editingProjId = signal<string | null>(null);
  protected readonly editingClientId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly pl = signal<ProfitLossSummary | null>(null);
  protected readonly activities = signal<BusinessActivity[]>([]);
  protected readonly projects = signal<BusinessProject[]>([]);
  protected readonly clients = signal<BusinessClient[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly actForm = this.fb.group({
    date: [localDay(), Validators.required],
    type: ['task' as BusinessActivityType, Validators.required],
    title: ['', Validators.required],
    amount: [0],
    durationMinutes: [0],
    projectId: [''],
    recordFinance: [true],
    recordTime: [true],
  });

  protected readonly projForm = this.fb.group({
    title: ['', Validators.required],
    clientId: [''],
    budget: [0],
  });

  protected readonly clientForm = this.fb.group({
    name: ['', Validators.required],
    phone: [''],
    company: [''],
  });

  constructor() {
    this.load();
  }

  load() {
    this.life.profitLoss().subscribe({ next: (s) => this.pl.set(s) });
    this.life.listBusinessActivities().subscribe({ next: (a) => this.activities.set(a) });
    this.life.listProjects().subscribe({ next: (p) => this.projects.set(p) });
    this.life.listClients().subscribe({ next: (c) => this.clients.set(c) });
  }

  editActivity(a: BusinessActivity) {
    this.tab.set('activities');
    this.editingActId.set(a.id);
    this.actForm.patchValue({
      date: a.date,
      type: a.type,
      title: a.title,
      amount: a.amount,
      durationMinutes: a.durationMinutes,
      projectId: a.projectId ?? '',
      recordFinance: false,
      recordTime: false,
    });
    this.showForm.set(true);
  }

  editProject(p: BusinessProject) {
    this.tab.set('projects');
    this.editingProjId.set(p.id);
    this.projForm.patchValue({ title: p.title, clientId: p.clientId ?? '', budget: p.budget });
    this.showForm.set(true);
  }

  editClient(c: BusinessClient) {
    this.tab.set('clients');
    this.editingClientId.set(c.id);
    this.clientForm.patchValue({ name: c.name, phone: c.phone ?? '', company: c.company ?? '' });
    this.showForm.set(true);
  }

  cancelEdit() {
    this.showForm.set(false);
    this.editingActId.set(null);
    this.editingProjId.set(null);
    this.editingClientId.set(null);
    this.actForm.reset({ date: localDay(), type: 'task', amount: 0, durationMinutes: 0, recordFinance: true, recordTime: true });
    this.projForm.reset({ budget: 0 });
    this.clientForm.reset();
  }

  submitActivity() {
    if (this.actForm.invalid) return;
    const v = this.actForm.getRawValue();
    this.saving.set(true);
    const payload = {
      date: v.date,
      type: v.type,
      title: v.title,
      amount: Number(v.amount ?? 0),
      durationMinutes: Number(v.durationMinutes ?? 0),
      projectId: v.projectId || null,
      recordFinance: Boolean(v.recordFinance),
      recordTime: Boolean(v.recordTime),
    };
    const id = this.editingActId();
    const req = id ? this.life.updateBusinessActivity(id, payload) : this.life.createBusinessActivity(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.error.set(errorText(e, 'Failed to save activity.'));
      },
    });
  }

  submitProject() {
    if (this.projForm.invalid) return;
    const v = this.projForm.getRawValue();
    this.saving.set(true);
    const payload = { title: v.title, clientId: v.clientId || null, budget: Number(v.budget ?? 0) };
    const id = this.editingProjId();
    const req = id ? this.life.updateProject(id, payload) : this.life.createProject(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  submitClient() {
    if (this.clientForm.invalid) return;
    const v = this.clientForm.getRawValue();
    this.saving.set(true);
    const payload = { name: v.name, phone: v.phone || null, company: v.company || null };
    const id = this.editingClientId();
    const req = id ? this.life.updateClient(id, payload) : this.life.createClient(payload);
    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelEdit();
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  updateProjectStatus(id: string, status: string) {
    this.life.updateProject(id, { status }).subscribe({ next: () => this.load() });
  }

  removeActivity(id: string) {
    if (!confirm('Delete activity?')) return;
    this.life.removeBusinessActivity(id).subscribe({ next: () => this.load() });
  }
  removeProject(id: string) {
    if (!confirm('Delete project?')) return;
    this.life.removeProject(id).subscribe({ next: () => this.load() });
  }
  removeClient(id: string) {
    if (!confirm('Delete client?')) return;
    this.life.removeClient(id).subscribe({ next: () => this.load() });
  }
}
