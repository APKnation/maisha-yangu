var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var BankrollService_1;
import { Injectable, NotFoundException, ForbiddenException, Logger, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BankrollTransaction } from './transaction.entity.js';
import { TransactionResponseDto } from './dto/transaction-response.dto.js';
let BankrollService = BankrollService_1 = class BankrollService {
    transactionRepository;
    logger = new Logger(BankrollService_1.name);
    constructor(transactionRepository) {
        this.transactionRepository = transactionRepository;
    }
    async deposit(userId, depositDto) {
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
        this.logger.log(`Deposit created: ${saved.id} (TSh ${depositDto.amount}) for user ${userId}`);
        return this.toResponse(saved);
    }
    async withdrawal(userId, withdrawalDto) {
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
        this.logger.log(`Withdrawal created: ${saved.id} (TSh ${withdrawalDto.amount}) for user ${userId}`);
        return this.toResponse(saved);
    }
    async findAll(userId, filters) {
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
    async findOne(id, userId) {
        const transaction = await this.transactionRepository.findOne({
            where: { id },
        });
        if (!transaction) {
            throw new NotFoundException(`Transaction with ID "${id}" not found.`);
        }
        if (transaction.userId !== userId) {
            throw new ForbiddenException('You do not own this transaction.');
        }
        return this.toResponse(transaction);
    }
    async update(id, userId, dto) {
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
    async remove(id, userId) {
        const transaction = await this.transactionRepository.findOne({
            where: { id },
        });
        if (!transaction) {
            throw new NotFoundException(`Transaction with ID "${id}" not found.`);
        }
        if (transaction.userId !== userId) {
            throw new ForbiddenException('You do not own this transaction.');
        }
        await this.transactionRepository.remove(transaction);
        this.logger.log(`Transaction deleted: ${id}`);
    }
    async getBalance(userId) {
        const transactions = await this.transactionRepository.find({
            where: { userId },
        });
        let balance = 0;
        for (const tx of transactions) {
            const amount = Number(tx.amount);
            if (tx.type === 'deposit')
                balance += amount;
            else
                balance -= amount;
        }
        return balance;
    }
    async getTotals(userId, startDate, endDate) {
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
            if (tx.type === 'deposit')
                deposits += amount;
            else
                withdrawals += amount;
        }
        return { deposits, withdrawals, net: deposits - withdrawals };
    }
    toResponse(transaction) {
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
};
BankrollService = BankrollService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(BankrollTransaction)),
    __metadata("design:paramtypes", [Repository])
], BankrollService);
export { BankrollService };
//# sourceMappingURL=bankroll.service.js.map