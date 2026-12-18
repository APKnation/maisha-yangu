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
import { Controller, Inject } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { call, PATTERNS } from '../common/services.js';
import { money } from '../common/day.js';
import { BankrollService } from './bankroll.service.js';
let BankrollController = class BankrollController {
    bankroll;
    sessions;
    constructor(bankroll, sessions) {
        this.bankroll = bankroll;
        this.sessions = sessions;
    }
    ping() {
        return 'ok';
    }
    deposit(data) {
        return this.bankroll.deposit(data.userId, data.dto);
    }
    withdrawal(data) {
        return this.bankroll.withdrawal(data.userId, data.dto);
    }
    findAll(filters) {
        return this.bankroll.findAll(filters.userId, filters);
    }
    async balance({ userId }) {
        const [cashFlow, played] = await Promise.all([
            this.bankroll.getBalance(userId),
            call(this.sessions, PATTERNS.sessions.summary, {
                userId,
            }),
        ]);
        return {
            balance: money(cashFlow + played.profit),
            cashFlow: money(cashFlow),
            sessionProfit: played.profit,
        };
    }
    async totals({ userId, startDate, endDate }) {
        const [totals, played] = await Promise.all([
            this.bankroll.getTotals(userId, startDate, endDate),
            call(this.sessions, PATTERNS.sessions.summary, {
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
    update(data) {
        return this.bankroll.update(data.id, data.userId, data.dto);
    }
    async remove({ id, userId }) {
        await this.bankroll.remove(id, userId);
        return { message: `Transaction ${id} deleted.` };
    }
};
__decorate([
    MessagePattern(PATTERNS.ping),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BankrollController.prototype, "ping", null);
__decorate([
    MessagePattern(PATTERNS.bankroll.deposit),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BankrollController.prototype, "deposit", null);
__decorate([
    MessagePattern(PATTERNS.bankroll.withdrawal),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BankrollController.prototype, "withdrawal", null);
__decorate([
    MessagePattern(PATTERNS.bankroll.findAll),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BankrollController.prototype, "findAll", null);
__decorate([
    MessagePattern(PATTERNS.bankroll.balance),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "balance", null);
__decorate([
    MessagePattern(PATTERNS.bankroll.totals),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "totals", null);
__decorate([
    MessagePattern(PATTERNS.bankroll.update),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BankrollController.prototype, "update", null);
__decorate([
    MessagePattern(PATTERNS.bankroll.remove),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "remove", null);
BankrollController = __decorate([
    Controller(),
    __param(1, Inject('SESSIONS')),
    __metadata("design:paramtypes", [BankrollService, Function])
], BankrollController);
export { BankrollController };
//# sourceMappingURL=bankroll.controller.js.map