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
import { DaybookService } from './daybook.service.js';
let DaybookController = class DaybookController {
    daybook;
    sessions;
    constructor(daybook, sessions) {
        this.daybook = daybook;
        this.sessions = sessions;
    }
    ping() {
        return 'ok';
    }
    create(data) {
        return this.daybook.create(data.userId, data.dto);
    }
    findAll({ userId }) {
        return this.daybook.findAll(userId);
    }
    findOne({ id, userId }) {
        return this.daybook.findOne(id, userId);
    }
    update(data) {
        return this.daybook.update(data.id, data.userId, data.dto);
    }
    async remove({ id, userId }) {
        await this.daybook.remove(id, userId);
        return { message: `Journal entry ${id} deleted.` };
    }
    async weekly(data) {
        const week = await this.daybook.getWeeklyInsight(data.userId, data.startDate);
        const played = await call(this.sessions, PATTERNS.sessions.summary, { userId: data.userId, startDate: week.startDate, endDate: week.endDate }).catch(() => null);
        const byDate = new Map(played?.byDate.map((d) => [d.date, d]));
        return {
            ...week,
            sessionProfit: played?.profit ?? null,
            daily: week.daily.map((day) => ({
                ...day,
                sessions: played ? (byDate.get(day.date)?.sessions ?? 0) : null,
                profit: byDate.get(day.date)?.profit ?? null,
            })),
        };
    }
};
__decorate([
    MessagePattern(PATTERNS.ping),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DaybookController.prototype, "ping", null);
__decorate([
    MessagePattern(PATTERNS.journal.create),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DaybookController.prototype, "create", null);
__decorate([
    MessagePattern(PATTERNS.journal.findAll),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DaybookController.prototype, "findAll", null);
__decorate([
    MessagePattern(PATTERNS.journal.findOne),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DaybookController.prototype, "findOne", null);
__decorate([
    MessagePattern(PATTERNS.journal.update),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], DaybookController.prototype, "update", null);
__decorate([
    MessagePattern(PATTERNS.journal.remove),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "remove", null);
__decorate([
    MessagePattern(PATTERNS.journal.weekly),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "weekly", null);
DaybookController = __decorate([
    Controller(),
    __param(1, Inject('SESSIONS')),
    __metadata("design:paramtypes", [DaybookService, Function])
], DaybookController);
export { DaybookController };
//# sourceMappingURL=daybook.controller.js.map