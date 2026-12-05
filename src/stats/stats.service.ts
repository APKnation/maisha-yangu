import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';

export interface DailySummary {
  date: string;
  sessions: number;
  buyIn: number;
  cashOut: number;
  profit: number;
  durationMinutes: number;
  deposits: number;
  withdrawals: number;
  netBankroll: number;
}

export interface RangeSummary {
  startDate: string;
  endDate: string;
  sessions: number;
  buyIn: number;
  cashOut: number;
  profit: number;
  durationHours: number;
  deposits: number;
  withdrawals: number;
  netBankroll: number;
}

@Injectable()
export class StatsService {
  private readonly logger = new Logger(StatsService.name);

  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    @InjectRepository(BankrollTransaction)
    private readonly transactionRepository: Repository<BankrollTransaction>,
  ) {}

  async getDailySummary(userId: string, date: string): Promise<DailySummary> {
    const [sessions, transactions] = await Promise.all([
      this.sessionRepository.find({
        where: { userId, date },
      }),
      this.transactionRepository.find({
        where: { userId, date },
      }),
    ]);

    let buyIn = 0;
    let cashOut = 0;
    let profit = 0;
    let durationMinutes = 0;

    for (const session of sessions) {
      buyIn += Number(session.buyIn);
      if (session.cashOut !== null) {
        cashOut += Number(session.cashOut);
        profit += Number(session.profit ?? 0);
      }
      durationMinutes += session.durationMinutes;
    }

    let deposits = 0;
    let withdrawals = 0;
    for (const tx of transactions) {
      const amount = Number(tx.amount);
      if (tx.type === 'deposit') deposits += amount;
      else withdrawals += amount;
    }

    return {
      date,
      sessions: sessions.length,
      buyIn,
      cashOut,
      profit,
      durationMinutes,
      deposits,
      withdrawals,
      netBankroll: deposits - withdrawals,
    };
  }

  async getRangeSummary(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<RangeSummary> {
    const [sessions, transactions] = await Promise.all([
      this.sessionRepository.find({
        where: { userId },
      }),
      this.transactionRepository.find({
        where: { userId },
      }),
    ]);

    const inRange = (date: string) =>
      date >= startDate && date <= endDate;

    const filteredSessions = sessions.filter((s) => inRange(s.date));
    const filteredTransactions = transactions.filter((t) =>
      inRange(t.date),
    );

    let buyIn = 0;
    let cashOut = 0;
    let profit = 0;
    let durationMinutes = 0;

    for (const session of filteredSessions) {
      buyIn += Number(session.buyIn);
      if (session.cashOut !== null) {
        cashOut += Number(session.cashOut);
        profit += Number(session.profit ?? 0);
      }
      durationMinutes += session.durationMinutes;
    }

    let deposits = 0;
    let withdrawals = 0;
    for (const tx of filteredTransactions) {
      const amount = Number(tx.amount);
      if (tx.type === 'deposit') deposits += amount;
      else withdrawals += amount;
    }

    return {
      startDate,
      endDate,
      sessions: filteredSessions.length,
      buyIn,
      cashOut,
      profit,
      durationHours: Math.round((durationMinutes / 60) * 100) / 100,
      deposits,
      withdrawals,
      netBankroll: deposits - withdrawals,
    };
  }
}
