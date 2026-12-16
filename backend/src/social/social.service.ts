import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { money } from '../common/day.js';
import { call, PATTERNS } from '../common/services.js';
import { Contact } from './contact.entity.js';
import {
  SocialActivity,
  type SocialCategory,
} from './social-activity.entity.js';
import type {
  CreateContactDto,
  CreateSocialActivityDto,
  UpdateContactDto,
  UpdateSocialActivityDto,
} from './dto/social.dto.js';

export interface SocialFilters {
  userId: string;
  category?: SocialCategory;
  contactId?: string;
  startDate?: string;
  endDate?: string;
}

export interface SocialSummary {
  totalActivities: number;
  familyVisits: number;
  eventsAttended: number;
  contributionsAndHelp: number;
  giftsGivenValue: number;
  giftsReceivedValue: number;
}

@Injectable()
export class SocialService {
  constructor(
    @InjectRepository(Contact)
    private readonly contactRepo: Repository<Contact>,
    @InjectRepository(SocialActivity)
    private readonly activityRepo: Repository<SocialActivity>,
    @Inject('FINANCE') private readonly finance: ClientProxy,
  ) {}

  createContact(userId: string, dto: CreateContactDto): Promise<Contact> {
    const contact = this.contactRepo.create({
      userId,
      name: dto.name,
      relationshipType: dto.relationshipType ?? 'friend',
      phone: dto.phone ?? null,
      notes: dto.notes ?? null,
    });
    return this.contactRepo.save(contact);
  }

  findAllContacts(userId: string): Promise<Contact[]> {
    return this.contactRepo.find({ where: { userId }, order: { name: 'ASC' } });
  }

  async findOneContact(id: string, userId: string): Promise<Contact> {
    const contact = await this.contactRepo.findOne({ where: { id } });
    if (!contact) throw new NotFoundException(`Contact "${id}" not found.`);
    if (contact.userId !== userId) {
      throw new ForbiddenException('You do not own this contact.');
    }
    return contact;
  }

  async updateContact(
    id: string,
    userId: string,
    dto: UpdateContactDto,
  ): Promise<Contact> {
    const contact = await this.findOneContact(id, userId);
    Object.assign(contact, dto);
    return this.contactRepo.save(contact);
  }

  async removeContact(id: string, userId: string): Promise<void> {
    const contact = await this.findOneContact(id, userId);
    await this.contactRepo.remove(contact);
  }

  async createActivity(
    userId: string,
    dto: CreateSocialActivityDto,
  ): Promise<SocialActivity> {
    if (dto.contactId) await this.findOneContact(dto.contactId, userId);

    const activity = this.activityRepo.create({
      userId,
      date: dto.date,
      category: dto.category,
      title: dto.title,
      location: dto.location ?? null,
      amount: dto.amount ?? 0,
      contactId: dto.contactId ?? null,
      daybookEntryId: dto.daybookEntryId ?? null,
      notes: dto.notes ?? null,
    });
    const saved = await this.activityRepo.save(activity);

    if (dto.recordFinance && (dto.amount ?? 0) > 0) {
      const isIncome = dto.category === 'gift_received';
      try {
        const tx = await call<{ id: string }>(
          this.finance,
          PATTERNS.finance.create,
          {
            userId,
            dto: {
              date: dto.date,
              type: isIncome ? 'income' : 'expense',
              title: dto.title,
              amount: dto.amount,
              category: 'social',
              linkedModule: 'social',
              linkedEntityId: saved.id,
            },
          },
        );
        saved.financeTransactionId = tx.id;
        await this.activityRepo.save(saved);
      } catch {
        // Finance service unavailable.
      }
    }

    return this.normalize(saved);
  }

  async findAllActivities(
    userId: string,
    filters: Omit<SocialFilters, 'userId'> = {},
  ): Promise<SocialActivity[]> {
    const qb = this.activityRepo
      .createQueryBuilder('s')
      .where('s.userId = :userId', { userId });
    if (filters.category) {
      qb.andWhere('s.category = :category', { category: filters.category });
    }
    if (filters.contactId) {
      qb.andWhere('s.contactId = :contactId', { contactId: filters.contactId });
    }
    if (filters.startDate) {
      qb.andWhere('s.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      qb.andWhere('s.date <= :endDate', { endDate: filters.endDate });
    }
    qb.orderBy('s.date', 'DESC').addOrderBy('s.createdAt', 'DESC');
    const rows = await qb.getMany();
    return rows.map((r) => this.normalize(r));
  }

  async findOneActivity(id: string, userId: string): Promise<SocialActivity> {
    const activity = await this.activityRepo.findOne({ where: { id } });
    if (!activity) {
      throw new NotFoundException(`Social activity "${id}" not found.`);
    }
    if (activity.userId !== userId) {
      throw new ForbiddenException('You do not own this social activity.');
    }
    return this.normalize(activity);
  }

  async updateActivity(
    id: string,
    userId: string,
    dto: UpdateSocialActivityDto,
  ): Promise<SocialActivity> {
    const activity = await this.findOneActivity(id, userId);
    if (dto.contactId) await this.findOneContact(dto.contactId, userId);
    Object.assign(activity, dto);
    const saved = await this.activityRepo.save(activity);
    return this.normalize(saved);
  }

  async removeActivity(id: string, userId: string): Promise<void> {
    const activity = await this.findOneActivity(id, userId);
    await this.activityRepo.remove(activity);
  }

  async summary(
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<SocialSummary> {
    const rows = await this.findAllActivities(userId, { startDate, endDate });
    let familyVisits = 0;
    let eventsAttended = 0;
    let contributionsAndHelp = 0;
    let giftsGivenValue = 0;
    let giftsReceivedValue = 0;

    for (const r of rows) {
      const amt = Number(r.amount);
      if (r.category === 'family_visit') familyVisits += 1;
      else if (r.category === 'event') eventsAttended += 1;
      else if (r.category === 'contribution' || r.category === 'help_support') {
        contributionsAndHelp = money(contributionsAndHelp + amt);
      } else if (r.category === 'gift_given') {
        giftsGivenValue = money(giftsGivenValue + amt);
      } else if (r.category === 'gift_received') {
        giftsReceivedValue = money(giftsReceivedValue + amt);
      }
    }

    return {
      totalActivities: rows.length,
      familyVisits,
      eventsAttended,
      contributionsAndHelp,
      giftsGivenValue,
      giftsReceivedValue,
    };
  }

  private normalize(a: SocialActivity): SocialActivity {
    a.amount = Number(a.amount);
    return a;
  }
}
