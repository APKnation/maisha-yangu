import { Inject, Injectable, Optional } from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { money } from '../common/day.js';
import type { SessionSummary } from '../sessions/sessions.service.js';
import type { DaybookEntryResponseDto } from '../daybook/dto/daybook-entry-response.dto.js';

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
  mood: number | null;
}

export interface MoodPerformance {
  mood: number;
  label: string;
  days: number;
  sessions: number;
  profit: number;
}

export interface RangeSummary {
  startDate: string;
  endDate: string;
  sessions: number;
  buyIn: number;
  cashOut: number;
  profit: number;
  roi: number | null;
  durationHours: number;
  deposits: number;
  withdrawals: number;
  netBankroll: number;
  byDate: Array<{ date: string; sessions: number; profit: number }>;
  moodPerformance: MoodPerformance[];
}

interface CashTotals {
  deposits: number;
  withdrawals: number;
  net: number;
}

@Injectable()
export class StatsService {
  constructor(
    @Inject('SESSIONS') private readonly sessions: ClientProxy,
    @Inject('BANKROLL') private readonly bankroll: ClientProxy,
    @Inject('JOURNAL') private readonly journal: ClientProxy,
    @Optional() @Inject('FINANCE') private readonly finance?: ClientProxy,
    @Optional() @Inject('HOUSEHOLD') private readonly household?: ClientProxy,
    @Optional() @Inject('HEALTH') private readonly health?: ClientProxy,
    @Optional() @Inject('TRANSPORT') private readonly transport?: ClientProxy,
    @Optional() @Inject('BUSINESS') private readonly business?: ClientProxy,
    @Optional() @Inject('LEARNING') private readonly learning?: ClientProxy,
    @Optional() @Inject('SOCIAL') private readonly social?: ClientProxy,
    @Optional() @Inject('ASSETS') private readonly assets?: ClientProxy,
    @Optional() @Inject('TIME') private readonly time?: ClientProxy,
    @Optional() @Inject('GOALS') private readonly goals?: ClientProxy,
  ) {}

  async getDailySummary(userId: string, date: string): Promise<DailySummary> {
    const { played, cash, entries } = await this.gather(userId, date, date);
    return {
      date,
      sessions: played.sessions,
      buyIn: played.buyIn,
      cashOut: played.cashOut,
      profit: played.profit,
      durationMinutes: played.durationMinutes,
      deposits: cash.deposits,
      withdrawals: cash.withdrawals,
      netBankroll: cash.net,
      mood: entries.find((e) => e.date === date)?.mood ?? null,
    };
  }

  async getRangeSummary(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<RangeSummary> {
    const { played, cash, entries } = await this.gather(
      userId,
      startDate,
      endDate,
    );
    return {
      startDate,
      endDate,
      sessions: played.sessions,
      buyIn: played.buyIn,
      cashOut: played.cashOut,
      profit: played.profit,
      roi: played.closedBuyIn
        ? money((played.profit / played.closedBuyIn) * 100)
        : null,
      durationHours: money(played.durationMinutes / 60),
      deposits: cash.deposits,
      withdrawals: cash.withdrawals,
      netBankroll: cash.net,
      byDate: played.byDate.map(({ date, sessions, profit }) => ({
        date,
        sessions,
        profit,
      })),
      moodPerformance: this.byMood(played, entries, startDate, endDate),
    };
  }

  /** Unified cross-module overview across all life & finance domains. */
  async getLifeOverview(userId: string, startDate: string, endDate: string) {
    const range = { userId, startDate, endDate };
    const safeCall = async <T>(
      client: ClientProxy | undefined,
      pattern: string,
      payload: object,
    ): Promise<T | null> => {
      if (!client) return null;
      try {
        return await call<T>(client, pattern, payload);
      } catch {
        return null;
      }
    };

    const [
      rangeSummary,
      finance,
      household,
      health,
      transport,
      business,
      learning,
      social,
      assets,
      time,
      goals,
    ] = await Promise.all([
      this.getRangeSummary(userId, startDate, endDate),
      safeCall(this.finance, PATTERNS.finance.summary, range),
      safeCall(this.household, PATTERNS.household.summary, range),
      safeCall(this.health, PATTERNS.health.summary, range),
      safeCall(this.transport, PATTERNS.transport.summary, range),
      safeCall(this.business, PATTERNS.business.profitLoss, range),
      safeCall(this.learning, PATTERNS.learning.summary, range),
      safeCall(this.social, PATTERNS.social.summary, range),
      safeCall(this.assets, PATTERNS.assets.summary, { userId }),
      safeCall(this.time, PATTERNS.time.dailySummary, {
        userId,
        date: endDate,
      }),
      safeCall(this.goals, PATTERNS.goals.summary, { userId }),
    ]);

    return {
      period: { startDate, endDate },
      pokerAndBankroll: rangeSummary,
      finance,
      household,
      health,
      transport,
      business,
      learning,
      social,
      assets,
      time,
      goals,
    };
  }

  private async gather(userId: string, startDate: string, endDate: string) {
    const range = { userId, startDate, endDate };
    const [played, cash, entries] = await Promise.all([
      call<SessionSummary>(this.sessions, PATTERNS.sessions.summary, range),
      call<CashTotals>(this.bankroll, PATTERNS.bankroll.totals, range),
      call<DaybookEntryResponseDto[]>(this.journal, PATTERNS.journal.findAll, {
        userId,
      }),
    ]);
    return { played, cash, entries };
  }

  /** How results differ with the mood logged that day. */
  private byMood(
    played: SessionSummary,
    entries: DaybookEntryResponseDto[],
    startDate: string,
    endDate: string,
  ): MoodPerformance[] {
    const days = new Map(played.byDate.map((d) => [d.date, d]));
    const moods = new Map<number, MoodPerformance>();
    for (const entry of entries) {
      const day = days.get(entry.date);
      if (!day || entry.date < startDate || entry.date > endDate) continue;
      const row = moods.get(entry.mood) ?? {
        mood: entry.mood,
        label: entry.moodLabel,
        days: 0,
        sessions: 0,
        profit: 0,
      };
      row.days += 1;
      row.sessions += day.sessions;
      row.profit = money(row.profit + day.profit);
      moods.set(entry.mood, row);
    }
    return [...moods.values()].sort((a, b) => a.mood - b.mood);
  }
}
