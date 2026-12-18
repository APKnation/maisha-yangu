import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LifeService } from '../../core/services/life.service';
import type {
  SocialActivity,
  SocialCategory,
  SocialContact,
  SocialSummary,
} from '../../core/models/life.model';
import { errorText, localDay, money } from '../../core/util/format';

@Component({
  selector: 'app-social',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="section-title">Relationships & Social</h1>
          <p class="caption-mono">Family visits, friends, help/support, contributions, gifts & events</p>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn-sm-secondary" (click)="tab.set('activities')">Activities</button>
          <button type="button" class="btn-sm-secondary" (click)="tab.set('contacts')">Contacts ({{ contacts().length }})</button>
          <button type="button" class="btn-primary" (click)="showForm.set(!showForm())">{{ showForm() ? 'Cancel' : '+ Add new' }}</button>
        </div>
      </div>

      @if (error()) { <div class="alert" role="alert">{{ error() }}</div> }

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="cell p-6 sm:p-8"><p class="stat-label">Activities</p><p class="stat-value-lg">{{ summary()?.totalActivities ?? 0 }}</p><p class="caption-mono">{{ summary()?.familyVisits ?? 0 }} family visits</p></div>
        <div class="cell p-6 sm:p-8"><p class="stat-label">Events Attended</p><p class="stat-value-lg">{{ summary()?.eventsAttended ?? 0 }}</p></div>
        <div class="cell p-6 sm:p-8"><p class="stat-label">Support & Contributions</p><p class="stat-value-lg">{{ money(summary()?.contributionsAndHelp) }}</p></div>
        <div class="cell p-6 sm:p-8"><p class="stat-label">Gifts Given / Received</p><p class="stat-value-lg">{{ money(summary()?.giftsGivenValue) }}</p><p class="caption-mono">Received: {{ money(summary()?.giftsReceivedValue) }}</p></div>
      </div>

      @if (showForm() && tab() === 'activities') {
        <form class="card space-y-4" [formGroup]="actForm" (ngSubmit)="submitActivity()">
          <h2 class="text-base font-normal text-ink">Log Social Activity</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div><label class="label">Date</label><input class="input" type="date" formControlName="date" /></div>
            <div>
              <label class="label">Category</label>
              <select class="input" formControlName="category">
                <option value="family_visit">family_visit</option><option value="friend_contact">friend_contact</option>
                <option value="help_support">help_support</option><option value="contribution">contribution</option>
                <option value="gift_given">gift_given</option><option value="gift_received">gift_received</option>
                <option value="event">event</option>
              </select>
            </div>
            <div><label class="label">Title</label><input class="input" type="text" formControlName="title" /></div>
            <div>
              <label class="label">Contact</label>
              <select class="input" formControlName="contactId">
                <option value="">None</option>
                @for (c of contacts(); track c.id) { <option [value]="c.id">{{ c.name }} ({{ c.relationshipType }})</option> }
              </select>
            </div>
            <div><label class="label">Amount (TSh)</label><input class="input" type="number" formControlName="amount" /></div>
            <div class="flex items-center gap-2 pt-6">
              <input id="sc-fin" type="checkbox" formControlName="recordFinance" />
              <label for="sc-fin" class="text-sm">Sync amount to Finance</label>
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : '+ Save' }}
            </button>
          </div>
        </form>
      }

      @if (showForm() && tab() === 'contacts') {
        <form class="card space-y-4" [formGroup]="contactForm" (ngSubmit)="submitContact()">
          <h2 class="text-base font-normal text-ink">New Contact</h2>
          <div class="grid gap-4 sm:grid-cols-3">
            <div><label class="label">Name</label><input class="input" type="text" formControlName="name" /></div>
            <div>
              <label class="label">Relationship</label>
              <select class="input" formControlName="relationshipType">
                <option value="family">family</option><option value="friend">friend</option>
                <option value="colleague">colleague</option><option value="community">community</option>
                <option value="other">other</option>
              </select>
            </div>
            <div><label class="label">Phone</label><input class="input" type="text" formControlName="phone" /></div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner"></span> }
              {{ saving() ? 'Saving...' : '+ Save contact' }}
            </button>
          </div>
        </form>
      }

      @if (tab() === 'activities') {
        <div class="cell p-6 sm:p-8">
          <h2 class="text-base font-normal text-ink">Social Activities</h2>
          @if (activities().length === 0) { <p class="empty">No social activities yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Date</th><th>Category</th><th>Title</th><th class="num">Amount</th><th></th></tr></thead>
                <tbody>
                  @for (a of activities(); track a.id) {
                    <tr>
                      <td>{{ a.date }}</td>
                      <td><span class="badge">{{ a.category.replace('_', ' ') }}</span></td>
                      <td>{{ a.title }}</td>
                      <td class="num">{{ money(a.amount) }}</td>
                      <td class="num"><button type="button" class="link-plain text-primary-deep" (click)="removeActivity(a.id)">Delete</button></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      } @else {
        <div class="cell p-6 sm:p-8">
          <h2 class="text-base font-normal text-ink">Contacts</h2>
          @if (contacts().length === 0) { <p class="empty">No contacts yet.</p> }
          @else {
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Name</th><th>Relationship</th><th>Phone</th><th></th></tr></thead>
                <tbody>
                  @for (c of contacts(); track c.id) {
                    <tr>
                      <td class="font-medium">{{ c.name }}</td>
                      <td class="capitalize">{{ c.relationshipType }}</td>
                      <td>{{ c.phone || '—' }}</td>
                      <td class="num"><button type="button" class="link-plain text-primary-deep" (click)="removeContact(c.id)">Delete</button></td>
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
export class SocialComponent {
  private readonly life = inject(LifeService);
  private readonly fb = inject(FormBuilder);

  protected readonly money = money;
  protected readonly tab = signal<'activities' | 'contacts'>('activities');
  protected readonly showForm = signal(false);
  protected readonly saving = signal(false);
  protected readonly summary = signal<SocialSummary | null>(null);
  protected readonly activities = signal<SocialActivity[]>([]);
  protected readonly contacts = signal<SocialContact[]>([]);
  protected readonly error = signal<string | null>(null);

  protected readonly actForm = this.fb.group({
    date: [localDay(), Validators.required],
    category: ['family_visit' as SocialCategory, Validators.required],
    title: ['', Validators.required],
    contactId: [''],
    amount: [0],
    recordFinance: [true],
  });

  protected readonly contactForm = this.fb.group({
    name: ['', Validators.required],
    relationshipType: ['friend' as SocialContact['relationshipType']],
    phone: [''],
  });

  constructor() {
    this.load();
  }

  load() {
    this.life.socialSummary().subscribe({ next: (s) => this.summary.set(s) });
    this.life.listSocialActivities().subscribe({ next: (a) => this.activities.set(a) });
    this.life.listContacts().subscribe({ next: (c) => this.contacts.set(c) });
  }

  submitActivity() {
    if (this.actForm.invalid) return;
    const v = this.actForm.getRawValue();
    this.saving.set(true);
    this.life
      .createSocialActivity({
        date: v.date,
        category: v.category,
        title: v.title,
        contactId: v.contactId || null,
        amount: Number(v.amount ?? 0),
        recordFinance: Boolean(v.recordFinance),
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.showForm.set(false);
          this.actForm.reset({ date: localDay(), category: 'family_visit', amount: 0, recordFinance: true });
          this.load();
        },
        error: (e) => {
          this.saving.set(false);
          this.error.set(errorText(e, 'Failed to save activity.'));
        },
      });
  }

  submitContact() {
    if (this.contactForm.invalid) return;
    const v = this.contactForm.getRawValue();
    this.saving.set(true);
    this.life.createContact({ name: v.name, relationshipType: v.relationshipType, phone: v.phone || null }).subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.contactForm.reset({ relationshipType: 'friend' });
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  removeActivity(id: string) {
    if (!confirm('Delete social activity?')) return;
    this.life.removeSocialActivity(id).subscribe({ next: () => this.load() });
  }
  removeContact(id: string) {
    if (!confirm('Delete contact?')) return;
    this.life.removeContact(id).subscribe({ next: () => this.load() });
  }
}
