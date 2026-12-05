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
var StatsService_1;
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from '../sessions/session.entity.js';
import { BankrollTransaction } from '../bankroll/transaction.entity.js';
let StatsService = StatsService_1 = class StatsService {
    sessionRepository;
    transactionRepository;
    logger = new Logger(StatsService_1.name);
    constructor(sessionRepository, transactionRepository) {
        this.sessionRepository = sessionRepository;
        this.transactionRepository = transactionRepository;
    }
    async getDailySummary(userId, date) {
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
            if (tx.type === 'deposit')
                deposits += amount;
            else
                withdrawals += amount;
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
    async getRangeSummary(userId, startDate, endDate) {
        const [sessions, transactions] = await Promise.all([
            this.sessionRepository.find({
                where: { userId },
            }),
            this.transactionRepository.find({
                where: { userId },
            }),
        ]);
        const inRange = (date) => date >= startDate && date <= endDate;
        const filteredSessions = sessions.filter((s) => inRange(s.date));
        const filteredTransactions = transactions.filter((t) => inRange(t.date));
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
            if (tx.type === 'deposit')
                deposits += amount;
            else
                withdrawals += amount;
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
};
StatsService = StatsService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(Session)),
    __param(1, InjectRepository(BankrollTransaction)),
    __metadata("design:paramtypes", [Repository,
        Repository])
], StatsService);
export { StatsService };
//# sourceMappingURL=stats.service.js.map