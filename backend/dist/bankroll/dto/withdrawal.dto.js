var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsDay, MAX_AMOUNT } from '../../common/day.js';
import { IsString, IsOptional, IsNumber, Min, Max, MaxLength, IsIn, } from 'class-validator';
export class WithdrawalDto {
    date;
    amount;
    category;
    method;
    notes;
}
__decorate([
    IsDay(),
    __metadata("design:type", String)
], WithdrawalDto.prototype, "date", void 0);
__decorate([
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Amount must be a valid number with up to 2 decimals.' }),
    Min(0.01, { message: 'Amount must be greater than 0.' }),
    Max(MAX_AMOUNT, { message: 'Amount is too large.' }),
    __metadata("design:type", Number)
], WithdrawalDto.prototype, "amount", void 0);
__decorate([
    IsOptional(),
    IsIn(['purchase', 'service', 'cash_out', 'other'], {
        message: "Category must be 'purchase', 'service', 'cash_out', or 'other'.",
    }),
    __metadata("design:type", Object)
], WithdrawalDto.prototype, "category", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(50, { message: 'Method must be at most 50 characters.' }),
    __metadata("design:type", Object)
], WithdrawalDto.prototype, "method", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1000, { message: 'Notes must be at most 1000 characters.' }),
    __metadata("design:type", Object)
], WithdrawalDto.prototype, "notes", void 0);
//# sourceMappingURL=withdrawal.dto.js.map