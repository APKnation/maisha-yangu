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
import { Controller, Post, Get, Delete, Body, Param, Query, UseGuards, } from '@nestjs/common';
import { BankrollService } from './bankroll.service.js';
import { DepositDto } from './dto/deposit.dto.js';
import { WithdrawalDto } from './dto/withdrawal.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../auth/decorators/user.decorator.js';
let BankrollController = class BankrollController {
    bankrollService;
    constructor(bankrollService) {
        this.bankrollService = bankrollService;
    }
    async deposit(user, depositDto) {
        return this.bankrollService.deposit(user.id, depositDto);
    }
    async withdrawal(user, withdrawalDto) {
        return this.bankrollService.withdrawal(user.id, withdrawalDto);
    }
    async findAll(user, filters) {
        return this.bankrollService.findAll(user.id, {
            ...filters,
            userId: user.id,
        });
    }
    async getBalance(user) {
        const balance = await this.bankrollService.getBalance(user.id);
        return { balance };
    }
    async getTotals(user, startDate, endDate) {
        return this.bankrollService.getTotals(user.id, startDate, endDate);
    }
    async remove(user, id) {
        await this.bankrollService.remove(id, user.id);
        return { message: `Transaction ${id} deleted.` };
    }
};
__decorate([
    Post('deposit'),
    __param(0, User()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, DepositDto]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "deposit", null);
__decorate([
    Post('withdrawal'),
    __param(0, User()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, WithdrawalDto]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "withdrawal", null);
__decorate([
    Get(),
    __param(0, User()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "findAll", null);
__decorate([
    Get('balance'),
    __param(0, User()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "getBalance", null);
__decorate([
    Get('totals'),
    __param(0, User()),
    __param(1, Query('startDate')),
    __param(2, Query('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "getTotals", null);
__decorate([
    Delete(':id'),
    __param(0, User()),
    __param(1, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], BankrollController.prototype, "remove", null);
BankrollController = __decorate([
    Controller('bankroll'),
    UseGuards(JwtAuthGuard),
    __metadata("design:paramtypes", [BankrollService])
], BankrollController);
export { BankrollController };
//# sourceMappingURL=bankroll.controller.js.map