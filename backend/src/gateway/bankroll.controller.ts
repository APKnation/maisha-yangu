import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { DepositDto } from '../bankroll/dto/deposit.dto.js';
import { WithdrawalDto } from '../bankroll/dto/withdrawal.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { DateRangeQuery, TransactionQuery } from './query.dto.js';
import { RealtimeService } from './realtime.service.js';
import { WS_EVENTS } from './ws-events.js';

@Controller('bankroll')
@UseGuards(JwtAuthGuard)
export class BankrollHttpController {
  constructor(
    @Inject('BANKROLL') private readonly bankroll: ClientProxy,
    private readonly realtime: RealtimeService,
  ) {}

  @Post('deposit')
  async deposit(@User() user: { id: string }, @Body() dto: DepositDto) {
    const result = await call<{ id?: string }>(this.bankroll, PATTERNS.bankroll.deposit, {
      userId: user.id,
      dto,
    });
    this.realtime.recordCreated(user.id, 'bankroll', result, result?.id ?? null);
    return result;
  }

  @Post('withdrawal')
  async withdrawal(@User() user: { id: string }, @Body() dto: WithdrawalDto) {
    const result = await call<{ id?: string }>(this.bankroll, PATTERNS.bankroll.withdrawal, {
      userId: user.id,
      dto,
    });
    this.realtime.recordCreated(user.id, 'bankroll', result, result?.id ?? null);
    return result;
  }

  @Get()
  findAll(@User() user: { id: string }, @Query() query: TransactionQuery) {
    return call(this.bankroll, PATTERNS.bankroll.findAll, {
      ...query,
      userId: user.id,
    });
  }

  @Get('balance')
  balance(@User() user: { id: string }) {
    return call(this.bankroll, PATTERNS.bankroll.balance, { userId: user.id });
  }

  @Get('totals')
  totals(@User() user: { id: string }, @Query() query: DateRangeQuery) {
    return call(this.bankroll, PATTERNS.bankroll.totals, {
      ...query,
      userId: user.id,
    });
  }

  @Patch(':id')
  async update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: WithdrawalDto,
  ) {
    const result = await call(this.bankroll, PATTERNS.bankroll.update, {
      id,
      userId: user.id,
      dto,
    });
    this.realtime.recordUpdated(user.id, 'bankroll', result, id);
    return result;
  }

  @Delete(':id')
  async remove(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await call(this.bankroll, PATTERNS.bankroll.remove, {
      id,
      userId: user.id,
    });
    this.realtime.recordDeleted(user.id, 'bankroll', id);
  }
}
