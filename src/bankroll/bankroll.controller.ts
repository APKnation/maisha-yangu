import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BankrollService } from './bankroll.service.js';
import { DepositDto } from './dto/deposit.dto.js';
import { WithdrawalDto } from './dto/withdrawal.dto.js';
import { TransactionResponseDto } from './dto/transaction-response.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
import { TransactionFilters } from './bankroll.service.js';

@Controller('bankroll')
@UseGuards(JwtAuthGuard)
export class BankrollController {
  constructor(private readonly bankrollService: BankrollService) {}

  @Post('deposit')
  async deposit(
    @User() user: { id: string },
    @Body() depositDto: DepositDto,
  ): Promise<TransactionResponseDto> {
    return this.bankrollService.deposit(user.id, depositDto);
  }

  @Post('withdrawal')
  async withdrawal(
    @User() user: { id: string },
    @Body() withdrawalDto: WithdrawalDto,
  ): Promise<TransactionResponseDto> {
    return this.bankrollService.withdrawal(user.id, withdrawalDto);
  }

  @Get()
  async findAll(
    @User() user: { id: string },
    @Query()
    filters: TransactionFilters & { userId?: string },
  ): Promise<TransactionResponseDto[]> {
    return this.bankrollService.findAll(user.id, {
      ...filters,
      userId: user.id,
    });
  }

  @Get('balance')
  async getBalance(@User() user: { id: string }): Promise<{
    balance: number;
  }> {
    const balance = await this.bankrollService.getBalance(user.id);
    return { balance };
  }

  @Get('totals')
  async getTotals(
    @User() user: { id: string },
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<{
    deposits: number;
    withdrawals: number;
    net: number;
  }> {
    return this.bankrollService.getTotals(user.id, startDate, endDate);
  }

  @Delete(':id')
  async remove(
    @User() user: { id: string },
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    await this.bankrollService.remove(id, user.id);
    return { message: `Transaction ${id} deleted.` };
  }
}
