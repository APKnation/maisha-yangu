import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BankrollTransaction } from './transaction.entity.js';
import { DepositDto } from './dto/deposit.dto.js';
import { WithdrawalDto } from './dto/withdrawal.dto.js';
import { TransactionResponseDto } from './dto/transaction-response.dto.js';

export type TransactionFilters = {
  userId: string;
  type?: 'deposit' | 'withdrawal';
  category?: 'purchase' | 'service' | 'cash_out' | 'other';
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
};

@Injectable()
export class BankrollService {
  private readonly logger = new Logger(BankrollService.name);

  constructor(
    @InjectRepository(BankrollTransaction)
    private readonly transactionRepository: Repository<BankrollTransaction>,
  ) {}

  async deposit(
    userId: string,
    depositDto: DepositDto,
  ): Promise<TransactionResponseDto> {
    const transaction = this.transactionRepository.create({
      userId,
      type: 'deposit',
      category: depositDto.category ?? 'deposit',
      amount: depositDto.amount,
      date: depositDto.date,
      method: depositDto.method ?? null,
      notes: depositDto.notes ?? null,
    });
    const saved = await this.transactionRepository.save(transaction);
    this.logger.log(
      `Deposit created: ${saved.id} (TSh ${depositDto.amount}) for user ${userId}`,
    );

    return this.toResponse(saved);
  }

  async withdrawal(
    userId: string,
    withdrawalDto: WithdrawalDto,
  ): Promise<TransactionResponseDto> {
    const transaction = this.transactionRepository.create({
      userId,
      type: 'withdrawal',
      category: withdrawalDto.category ?? 'other',
      amount: withdrawalDto.amount,
      date: withdrawalDto.date,
      method: withdrawalDto.method ?? null,
      notes: withdrawalDto.notes ?? null,
    });
    const saved = await this.transactionRepository.save(transaction);
    this.logger.log(
      `Withdrawal created: ${saved.id} (TSh ${withdrawalDto.amount}) for user ${userId}`,
    );

    return this.toResponse(saved);
  }

  async findAll(
    userId: string,
    filters: TransactionFilters,
  ): Promise<TransactionResponseDto[]> {
    const query = this.transactionRepository.createQueryBuilder('tx');

    query.where('tx.userId = :userId', { userId });

    if (filters.type) {
      query.andWhere('tx.type = :type', { type: filters.type });
    }
    if (filters.category) {
      query.andWhere('tx.category = :category', { category: filters.category });
    }
    if (filters.startDate) {
      query.andWhere('tx.date >= :startDate', { startDate: filters.startDate });
    }
    if (filters.endDate) {
      query.andWhere('tx.date <= :endDate', { endDate: filters.endDate });
    }

    query.orderBy('tx.date', 'DESC').addOrderBy('tx.createdAt', 'DESC');

    const transactions = await query.getMany();
    return transactions.map((t) => this.toResponse(t));
  }

  async findOne(id: string, userId: string): Promise<TransactionResponseDto> {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
    });
    if (!transaction) {
      throw new NotFoundException(
        `Transaction with ID "${id}" not found.`,
      );
    }
    if (transaction.userId !== userId) {
      throw new ForbiddenException('You do not own this transaction.');
    }
    return this.toResponse(transaction);
  }

  async update(
    id: string,
    userId: string,
    dto: Partial<WithdrawalDto>,
  ): Promise<TransactionResponseDto> {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
    });
    if (!transaction) {
      throw new NotFoundException(`Transaction with ID "${id}" not found.`);
    }
    if (transaction.userId !== userId) {
      throw new ForbiddenException('You do not own this transaction.');
    }
    Object.assign(transaction, dto);
    const saved = await this.transactionRepository.save(transaction);
    return this.toResponse(saved);
  }

  async remove(id: string, userId: string): Promise<void> {
    const transaction = await this.transactionRepository.findOne({
      where: { id },
    });
    if (!transaction) {
      throw new NotFoundException(
        `Transaction with ID "${id}" not found.`,
      );
    }
    if (transaction.userId !== userId) {
      throw new ForbiddenException('You do not own this transaction.');
    }
    await this.transactionRepository.remove(transaction);
    this.logger.log(`Transaction deleted: ${id}`);
  }

  async getBalance(userId: string): Promise<number> {
    const transactions = await this.transactionRepository.find({
      where: { userId },
    });
    let balance = 0;
    for (const tx of transactions) {
      const amount = Number(tx.amount);
      if (tx.type === 'deposit') balance += amount;
      else balance -= amount;
    }
    return balance;
  }

  async getTotals(
    userId: string,
    startDate?: string,
    endDate?: string,
  ): Promise<{
    deposits: number;
    withdrawals: number;
    net: number;
  }> {
    const query = this.transactionRepository.createQueryBuilder('tx');
    query.where('tx.userId = :userId', { userId });
    if (startDate) {
      query.andWhere('tx.date >= :startDate', { startDate });
    }
    if (endDate) {
      query.andWhere('tx.date <= :endDate', { endDate });
    }
    const transactions = await query.getMany();

    let deposits = 0;
    let withdrawals = 0;
    for (const tx of transactions) {
      const amount = Number(tx.amount);
      if (tx.type === 'deposit') deposits += amount;
      else withdrawals += amount;
    }
    return { deposits, withdrawals, net: deposits - withdrawals };
  }

  private toResponse(
    transaction: BankrollTransaction,
  ): TransactionResponseDto {
    return new TransactionResponseDto({
      id: transaction.id,
      userId: transaction.userId,
      type: transaction.type,
      category: transaction.category,
      amount: Number(transaction.amount),
      date: transaction.date,
      method: transaction.method,
      notes: transaction.notes,
      createdAt: transaction.createdAt,
    });
  }
}
