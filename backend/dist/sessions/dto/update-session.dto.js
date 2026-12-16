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
import { IsString, IsNotEmpty, IsEnum, IsOptional, IsNumber, Min, Max, MaxLength, } from 'class-validator';
export class UpdateSessionDto {
    date;
    gameType;
    stakes;
    buyIn;
    cashOut;
    durationMinutes;
    location;
    notes;
}
__decorate([
    IsOptional(),
    IsDay(),
    __metadata("design:type", String)
], UpdateSessionDto.prototype, "date", void 0);
__decorate([
    IsOptional(),
    IsEnum(['cash', 'tournament'], {
        message: 'gameType must be "cash" or "tournament".',
    }),
    __metadata("design:type", String)
], UpdateSessionDto.prototype, "gameType", void 0);
__decorate([
    IsOptional(),
    IsString(),
    IsNotEmpty({ message: 'Stakes are required.' }),
    MaxLength(50, { message: 'Stakes must be at most 50 characters.' }),
    __metadata("design:type", String)
], UpdateSessionDto.prototype, "stakes", void 0);
__decorate([
    IsOptional(),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Buy-in must be a valid number with up to 2 decimals.' }),
    Min(0, { message: 'Buy-in cannot be negative.' }),
    Max(MAX_AMOUNT, { message: 'Amount is too large.' }),
    __metadata("design:type", Number)
], UpdateSessionDto.prototype, "buyIn", void 0);
__decorate([
    IsOptional(),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Cash-out must be a valid number with up to 2 decimals.' }),
    Min(0, { message: 'Cash-out cannot be negative.' }),
    Max(MAX_AMOUNT, { message: 'Amount is too large.' }),
    __metadata("design:type", Object)
], UpdateSessionDto.prototype, "cashOut", void 0);
__decorate([
    IsOptional(),
    IsNumber(),
    Min(0, { message: 'Duration cannot be negative.' }),
    __metadata("design:type", Number)
], UpdateSessionDto.prototype, "durationMinutes", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(200, { message: 'Location must be at most 200 characters.' }),
    __metadata("design:type", Object)
], UpdateSessionDto.prototype, "location", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(1000, { message: 'Notes must be at most 1000 characters.' }),
    __metadata("design:type", Object)
], UpdateSessionDto.prototype, "notes", void 0);
//# sourceMappingURL=update-session.dto.js.map