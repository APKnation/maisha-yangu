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
import { Controller, Post, Get, Patch, Delete, Body, Param, Query, UseGuards, } from '@nestjs/common';
import { DaybookService } from './daybook.service.js';
import { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
let DaybookController = class DaybookController {
    daybookService;
    constructor(daybookService) {
        this.daybookService = daybookService;
    }
    async create(user, createDaybookEntryDto) {
        return this.daybookService.create(user.id, createDaybookEntryDto);
    }
    async findAll(user) {
        return this.daybookService.findAll(user.id);
    }
    async findOne(user, id) {
        return this.daybookService.findOne(id, user.id);
    }
    async update(user, id, updateDaybookEntryDto) {
        return this.daybookService.update(id, user.id, updateDaybookEntryDto);
    }
    async remove(user, id) {
        await this.daybookService.remove(id, user.id);
        return { message: `Journal entry ${id} deleted.` };
    }
    async getWeeklyInsight(user, startDate) {
        if (!startDate) {
            throw new Error('Query parameter "startDate" (YYYY-MM-DD) is required.');
        }
        return this.daybookService.getWeeklyInsight(user.id, startDate);
    }
};
__decorate([
    Post(),
    __param(0, User()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateDaybookEntryDto]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "create", null);
__decorate([
    Get(),
    __param(0, User()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    __param(0, User()),
    __param(1, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "findOne", null);
__decorate([
    Patch(':id'),
    __param(0, User()),
    __param(1, Param('id')),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, UpdateDaybookEntryDto]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "update", null);
__decorate([
    Delete(':id'),
    __param(0, User()),
    __param(1, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "remove", null);
__decorate([
    Get('weekly'),
    __param(0, User()),
    __param(1, Query('startDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DaybookController.prototype, "getWeeklyInsight", null);
DaybookController = __decorate([
    Controller('daybook'),
    UseGuards(JwtAuthGuard),
    __metadata("design:paramtypes", [DaybookService])
], DaybookController);
export { DaybookController };
//# sourceMappingURL=daybook.controller.js.map