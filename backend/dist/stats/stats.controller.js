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
import { Controller, Get, Query, UseGuards, } from '@nestjs/common';
import { StatsService } from './stats.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
let StatsController = class StatsController {
    statsService;
    constructor(statsService) {
        this.statsService = statsService;
    }
    async getDailySummary(user, date) {
        if (!date) {
            throw new Error('Query parameter "date" (YYYY-MM-DD) is required.');
        }
        return this.statsService.getDailySummary(user.id, date);
    }
    async getRangeSummary(user, startDate, endDate) {
        if (!startDate || !endDate) {
            throw new Error('Query parameters "startDate" and "endDate" (YYYY-MM-DD) are required.');
        }
        return this.statsService.getRangeSummary(user.id, startDate, endDate);
    }
};
__decorate([
    Get('daily'),
    __param(0, User()),
    __param(1, Query('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], StatsController.prototype, "getDailySummary", null);
__decorate([
    Get('range'),
    __param(0, User()),
    __param(1, Query('startDate')),
    __param(2, Query('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], StatsController.prototype, "getRangeSummary", null);
StatsController = __decorate([
    Controller('stats'),
    UseGuards(JwtAuthGuard),
    __metadata("design:paramtypes", [StatsService])
], StatsController);
export { StatsController };
//# sourceMappingURL=stats.controller.js.map