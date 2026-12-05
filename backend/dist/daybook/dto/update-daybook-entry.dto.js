var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsDateString, IsEnum, IsOptional, IsString, MaxLength, } from 'class-validator';
export class UpdateDaybookEntryDto {
    date;
    mood;
    notes;
}
__decorate([
    IsOptional(),
    IsDateString({}, { message: 'Date must be a valid date in YYYY-MM-DD format.' }),
    __metadata("design:type", String)
], UpdateDaybookEntryDto.prototype, "date", void 0);
__decorate([
    IsOptional(),
    IsEnum([1, 2, 3, 4, 5], {
        message: 'Mood must be an integer between 1 and 5.',
    }),
    __metadata("design:type", Number)
], UpdateDaybookEntryDto.prototype, "mood", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(2000, { message: 'Notes must be at most 2000 characters.' }),
    __metadata("design:type", Object)
], UpdateDaybookEntryDto.prototype, "notes", void 0);
//# sourceMappingURL=update-daybook-entry.dto.js.map