import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { money } from '../common/day.js';
import type { SessionSummary } from '../sessions/sessions.service.js';
import { BankrollService } from './bankroll.service.js';
import type { TransactionFilters } from './bankroll.service.js';
import type { DepositDto } from './dto/deposit.dto.js';
import type { WithdrawalDto } from './dto/withdrawal.dto.js';

type Range = { userId: string; startDate?: string; endDate?: string };

@Controller()
export class BankrollController {
  constructor(
    private readonly bankroll: BankrollService,
    @Inject('SESSIONS') private readonly sessions: ClientProxy,
  ) {}

  @MessagePattern(PATTERNS.ping)
  ping() {
    return 'ok';
  }

  @MessagePattern(PATTERNS.bankroll.deposit)
  deposit(@Payload() data: { userId: string; dto: DepositDto }) {
    return this.bankroll.deposit(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.bankroll.withdrawal)
  withdrawal(@Payload() data: { userId: string; dto: WithdrawalDto }) {
    return this.bankroll.withdrawal(data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.bankroll.findAll)
  findAll(@Payload() filters: TransactionFilters) {
    return this.bankroll.findAll(filters.userId, filters);
  }

  /** Bankroll = money moved in and out, plus results of finished sessions. */
  @MessagePattern(PATTERNS.bankroll.balance)
  async balance(@Payload() { userId }: { userId: string }) {
    const [cashFlow, played] = await Promise.all([
      this.bankroll.getBalance(userId),
      call<SessionSummary>(this.sessions, PATTERNS.sessions.summary, {
        userId,
      }),
    ]);
    return {
      balance: money(cashFlow + played.profit),
      cashFlow: money(cashFlow),
      sessionProfit: played.profit,
    };
  }

  @MessagePattern(PATTERNS.bankroll.totals)
  async totals(@Payload() { userId, startDate, endDate }: Range) {
    const [totals, played] = await Promise.all([
      this.bankroll.getTotals(userId, startDate, endDate),
      call<SessionSummary>(this.sessions, PATTERNS.sessions.summary, {
        userId,
        startDate,
        endDate,
      }),
    ]);
    return {
      deposits: money(totals.deposits),
      withdrawals: money(totals.withdrawals),
      net: money(totals.net),
      sessionProfit: played.profit,
    };
  }

  @MessagePattern(PATTERNS.bankroll.update)
  update(
    @Payload()
    data: { id: string; userId: string; dto: Partial<WithdrawalDto> },
  ) {
    return this.bankroll.update(data.id, data.userId, data.dto);
  }

  @MessagePattern(PATTERNS.bankroll.remove)
  async remove(@Payload() { id, userId }: { id: string; userId: string }) {
    await this.bankroll.remove(id, userId);
    return { message: `Transaction ${id} deleted.` };
  }
}
