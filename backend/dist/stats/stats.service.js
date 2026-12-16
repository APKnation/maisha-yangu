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
import { Inject, Injectable } from '@nestjs/common';
import { call, PATTERNS } from '../common/services.js';
import { money } from '../common/day.js';
let StatsService = class StatsService {
    sessions;
    bankroll;
    journal;
    constructor(sessions, bankroll, journal) {
        this.sessions = sessions;
        this.bankroll = bankroll;
        this.journal = journal;
    }
    async getDailySummary(userId, date) {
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
    async getRangeSummary(userId, startDate, endDate) {
        const { played, cash, entries } = await this.gather(userId, startDate, endDate);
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
    async gather(userId, startDate, endDate) {
        const range = { userId, startDate, endDate };
        const [played, cash, entries] = await Promise.all([
            call(this.sessions, PATTERNS.sessions.summary, range),
            call(this.bankroll, PATTERNS.bankroll.totals, range),
            call(this.journal, PATTERNS.journal.findAll, {
                userId,
            }),
        ]);
        return { played, cash, entries };
    }
    byMood(played, entries, startDate, endDate) {
        const days = new Map(played.byDate.map((d) => [d.date, d]));
        const moods = new Map();
        for (const entry of entries) {
            const day = days.get(entry.date);
            if (!day || entry.date < startDate || entry.date > endDate)
                continue;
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
};
StatsService = __decorate([
    Injectable(),
    __param(0, Inject('SESSIONS')),
    __param(1, Inject('BANKROLL')),
    __param(2, Inject('JOURNAL')),
    __metadata("design:paramtypes", [Function, Function, Function])
], StatsService);
export { StatsService };
//# sourceMappingURL=stats.service.js.map