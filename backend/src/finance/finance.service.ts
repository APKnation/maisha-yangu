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
import {
  FinanceRecord,
  type FinanceRecordStatus,
  type FinanceRecordType,
} from './finance-record.entity.js';
import type { CreateFinanceRecordDto } from './dto/create-finance-record.dto.js';
import type { UpdateFinanceRecordDto } from './dto/update-finance-record.dto.js';

export interface FinanceFilters {
  userId: string;
  type?: FinanceRecordType;
  status?: FinanceRecordStatus;
  category?: string;
  startDate?: string;
  endDate?: string;
}

export interface FinanceSummary {
  income: number;
  expenses: number;
  purchases: number;
  bills: number;
  savings: number;
  debts: number;
  loans: number;
  transfers: number;
  netCashFlow: number;
  bankrollBalance: number | null;
}

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(FinanceRecord)
    private readonly repo: Repository<FinanceRecord>,
    @Inject('BANKROLL') private readonly bankroll: ClientProxy,
  ) {}

  async create(
    userId: string,
    dto: CreateFinanceRecordDto,
  ): Promise<FinanceRecord> {
    const record = this.repo.create({
      userId,
      date: dto.date,
      type: dto.type,
      status: dto.status ?? 'completed',
      title: dto.title,
      amount: dto.amount,
      category: dto.category ?? null,
      method: dto.method ?? null,
      counterparty: dto.counterparty ?? null,
      dueDate: dto.dueDate ?? null,
      bankrollTransactionId: dto.bankrollTransactionId ?? null,
      goalId: dto.goalId ?? null,
      linkedModule: dto.linkedModule ?? null,
      linkedEntityId: dto.linkedEntityId ?? null,
      notes: dto.notes ?? null,
    });
    const saved = await this.repo.save(record);
    return this.normalize(saved);
  }

  async findAll(
    userId: string,
    filters: Omit<FinanceFilters, 'userId'> = {},
  ): Promise<FinanceRecord[]> {
    const qb = this.repo.createQueryBuilder('f').where('f.userId = :userId', {
      userId,
    });
    if (filters.type) qb.andWhere('f.type = :type', { type: filters.type });
    if (filters.status) {
      qb.andWhere('f.status = :status', { status: filters.status });
    }
    if (filters.category) {
      qb.andWhere('f.category = :category', { category: filters.category });
    }
    if (filters.startDate) {
      qb.andWhere('f.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      qb.andWhere('f.date <= :endDate', { endDate: filters.endDate });
    }
    qb.orderBy('f.date', 'DESC').addOrderBy('f.createdAt', 'DESC');
    const rows = await qb.getMany();
    return rows.map((r) => this.normalize(r));
  }

  async findOne(id: string, userId: string): Promise<FinanceRecord> {
    const record = await this.repo.findOne({ where: { id } });
    if (!record) throw new NotFoundException(`Finance record "${id}" not found.`);
    if (record.userId !== userId) {
      throw new ForbiddenException('You do not own this finance record.');
    }
    return this.normalize(record);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateFinanceRecordDto,
  ): Promise<FinanceRecord> {
    const record = await this.findOne(id, userId);
    Object.assign(record, dto);
    const saved = await this.repo.save(record);
    return this.normalize(saved);
  }

  async remove(id: string, userId: string): Promise<void> {
    const record = await this.findOne(id, userId);
    await this.repo.remove(record);
  }

  async summary(
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<FinanceSummary> {
    const rows = await this.findAll(userId, { startDate, endDate });
    const totals: Record<FinanceRecordType, number> = {
      income: 0,
      expense: 0,
      purchase: 0,
      bill: 0,
      savings: 0,
      debt: 0,
      loan: 0,
      transfer: 0,
    };
    for (const row of rows) {
      if (row.status === 'cancelled') continue;
      totals[row.type] = money(totals[row.type] + Number(row.amount));
    }

    let bankrollBalance: number | null = null;
    try {
      const res = await call<{ balance: number }>(
        this.bankroll,
        PATTERNS.bankroll.balance,
        { userId },
      );
      bankrollBalance = res.balance;
    } catch {
      bankrollBalance = null;
    }

    const totalOut = money(totals.expense + totals.purchase + totals.bill);
    return {
      income: totals.income,
      expenses: totals.expense,
      purchases: totals.purchase,
      bills: totals.bill,
      savings: totals.savings,
      debts: totals.debt,
      loans: totals.loan,
      transfers: totals.transfer,
      netCashFlow: money(totals.income - totalOut),
      bankrollBalance,
    };
  }

  private normalize(r: FinanceRecord): FinanceRecord {
    r.amount = Number(r.amount);
    return r;
  }
}
