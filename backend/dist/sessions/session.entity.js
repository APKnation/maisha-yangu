var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, } from 'typeorm';
import { User } from '../users/user.entity.js';
let Session = class Session {
    id;
    userId;
    user;
    date;
    gameType;
    stakes;
    buyIn;
    cashOut;
    durationMinutes;
    location;
    notes;
    createdAt;
    updatedAt;
    get profit() {
        if (this.cashOut === null)
            return null;
        return this.cashOut - this.buyIn;
    }
};
__decorate([
    PrimaryGeneratedColumn('uuid'),
    __metadata("design:type", String)
], Session.prototype, "id", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Session.prototype, "userId", void 0);
__decorate([
    ManyToOne(() => User, (user) => user.sessions),
    JoinColumn({ name: 'userId' }),
    __metadata("design:type", User)
], Session.prototype, "user", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Session.prototype, "date", void 0);
__decorate([
    Column({ type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], Session.prototype, "gameType", void 0);
__decorate([
    Column(),
    __metadata("design:type", String)
], Session.prototype, "stakes", void 0);
__decorate([
    Column({ type: 'decimal', precision: 12, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Session.prototype, "buyIn", void 0);
__decorate([
    Column({ type: 'decimal', precision: 12, scale: 2, nullable: true }),
    __metadata("design:type", Object)
], Session.prototype, "cashOut", void 0);
__decorate([
    Column({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Session.prototype, "durationMinutes", void 0);
__decorate([
    Column({ type: 'varchar', nullable: true }),
    __metadata("design:type", Object)
], Session.prototype, "location", void 0);
__decorate([
    Column({ type: 'varchar', length: 1000, nullable: true }),
    __metadata("design:type", Object)
], Session.prototype, "notes", void 0);
__decorate([
    CreateDateColumn(),
    __metadata("design:type", Date)
], Session.prototype, "createdAt", void 0);
__decorate([
    UpdateDateColumn(),
    __metadata("design:type", Date)
], Session.prototype, "updatedAt", void 0);
Session = __decorate([
    Entity('poker_sessions')
], Session);
export { Session };
//# sourceMappingURL=session.entity.js.map