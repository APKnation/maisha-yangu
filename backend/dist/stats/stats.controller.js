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
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERNS } from '../common/services.js';
import { StatsService } from './stats.service.js';
let StatsController = class StatsController {
    stats;
    constructor(stats) {
        this.stats = stats;
    }
    ping() {
        return 'ok';
    }
    daily(data) {
        return this.stats.getDailySummary(data.userId, data.date);
    }
    range(data) {
        return this.stats.getRangeSummary(data.userId, data.startDate, data.endDate);
    }
    overview(data) {
        return this.stats.getLifeOverview(data.userId, data.startDate, data.endDate);
    }
};
__decorate([
    MessagePattern(PATTERNS.ping),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StatsController.prototype, "ping", null);
__decorate([
    MessagePattern(PATTERNS.stats.daily),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatsController.prototype, "daily", null);
__decorate([
    MessagePattern(PATTERNS.stats.range),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatsController.prototype, "range", null);
__decorate([
    MessagePattern(PATTERNS.stats.overview),
    __param(0, Payload()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StatsController.prototype, "overview", null);
StatsController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [StatsService])
], StatsController);
export { StatsController };
//# sourceMappingURL=stats.controller.js.map