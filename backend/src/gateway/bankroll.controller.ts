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

@Controller('bankroll')
@UseGuards(JwtAuthGuard)
export class BankrollHttpController {
  constructor(@Inject('BANKROLL') private readonly bankroll: ClientProxy) {}

  @Post('deposit')
  deposit(@User() user: { id: string }, @Body() dto: DepositDto) {
    return call(this.bankroll, PATTERNS.bankroll.deposit, {
      userId: user.id,
      dto,
    });
  }

  @Post('withdrawal')
  withdrawal(@User() user: { id: string }, @Body() dto: WithdrawalDto) {
    return call(this.bankroll, PATTERNS.bankroll.withdrawal, {
      userId: user.id,
      dto,
    });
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
  update(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: WithdrawalDto,
  ) {
    return call(this.bankroll, PATTERNS.bankroll.update, {
      id,
      userId: user.id,
      dto,
    });
  }

  @Delete(':id')
  remove(
    @User() user: { id: string },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return call(this.bankroll, PATTERNS.bankroll.remove, {
      id,
      userId: user.id,
    });
  }
}
