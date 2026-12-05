var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, Index, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, } from 'typeorm';
export const MOOD_LABELS = {
    1: 'Terrible',
    2: 'Bad',
    3: 'Neutral',
    4: 'Good',
    5: 'Great',
};
let DaybookEntry = class DaybookEntry {
    id;
    userId;
    date;
    mood;
    notes;
    createdAt;
    updatedAt;
    get moodLabel() {
        return MOOD_LABELS[this.mood];
    }
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], DaybookEntry.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], DaybookEntry.prototype, "userId", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], DaybookEntry.prototype, "date", void 0);
__decorate([
    Column({ type: 'int' }),
    __metadata("design:type", Number)
], DaybookEntry.prototype, "mood", void 0);
__decorate([
    Column({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], DaybookEntry.prototype, "notes", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], DaybookEntry.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], DaybookEntry.prototype, "updatedAt", void 0);
DaybookEntry = __decorate([
    Entity('daybook_entries'),
    Index('IDX_DAYBOOK_USER_DATE_UNIQUE', ['userId', 'date'], { unique: true })
], DaybookEntry);
export { DaybookEntry };
//# sourceMappingURL=daybook-entry.entity.js.map