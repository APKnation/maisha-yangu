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
var DaybookService_1;
import { Injectable, NotFoundException, ForbiddenException, ConflictException, Logger, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DaybookEntry, MOOD_LABELS } from './daybook-entry.entity.js';
import { DaybookEntryResponseDto } from './dto/daybook-entry-response.dto.js';
let DaybookService = DaybookService_1 = class DaybookService {
    entryRepository;
    logger = new Logger(DaybookService_1.name);
    constructor(entryRepository) {
        this.entryRepository = entryRepository;
    }
    async create(userId, createDaybookEntryDto) {
        const existing = await this.entryRepository.findOne({
            where: { userId, date: createDaybookEntryDto.date },
        });
        if (existing) {
            throw new ConflictException(`You already have a journal entry for ${createDaybookEntryDto.date}. Update it instead.`);
        }
        const entry = this.entryRepository.create({
            userId,
            date: createDaybookEntryDto.date,
            mood: createDaybookEntryDto.mood,
            notes: createDaybookEntryDto.notes ?? null,
        });
        const saved = await this.entryRepository.save(entry);
        this.logger.log(`Daybook entry created: ${saved.id} for user ${userId}`);
        return this.toResponse(saved);
    }
    async findAll(userId) {
        const entries = await this.entryRepository.find({
            where: { userId },
            order: { date: 'DESC' },
        });
        return entries.map((e) => this.toResponse(e));
    }
    async findOne(id, userId) {
        const entry = await this.entryRepository.findOne({ where: { id } });
        if (!entry) {
            throw new NotFoundException(`Journal entry with ID "${id}" not found.`);
        }
        if (entry.userId !== userId) {
            throw new ForbiddenException('You do not own this journal entry.');
        }
        return this.toResponse(entry);
    }
    async findByDate(userId, date) {
        const entry = await this.entryRepository.findOne({ where: { userId, date } });
        if (!entry)
            return null;
        return this.toResponse(entry);
    }
    async update(id, userId, updateDaybookEntryDto) {
        const entry = await this.entryRepository.findOne({ where: { id } });
        if (!entry) {
            throw new NotFoundException(`Journal entry with ID "${id}" not found.`);
        }
        if (entry.userId !== userId) {
            throw new ForbiddenException('You do not own this journal entry.');
        }
        if (updateDaybookEntryDto.date &&
            updateDaybookEntryDto.date !== entry.date) {
            const existing = await this.entryRepository.findOne({
                where: { userId, date: updateDaybookEntryDto.date },
            });
            if (existing) {
                throw new ConflictException(`You already have a journal entry for ${updateDaybookEntryDto.date}.`);
            }
        }
        Object.assign(entry, updateDaybookEntryDto, {
            notes: updateDaybookEntryDto.notes ?? entry.notes,
        });
        const saved = await this.entryRepository.save(entry);
        this.logger.log(`Daybook entry updated: ${saved.id}`);
        return this.toResponse(saved);
    }
    async remove(id, userId) {
        const entry = await this.entryRepository.findOne({ where: { id } });
        if (!entry) {
            throw new NotFoundException(`Journal entry with ID "${id}" not found.`);
        }
        if (entry.userId !== userId) {
            throw new ForbiddenException('You do not own this journal entry.');
        }
        await this.entryRepository.remove(entry);
        this.logger.log(`Daybook entry deleted: ${id}`);
    }
    async getWeeklyInsight(userId, startDate) {
        const endDate = this.addDays(startDate, 6);
        const entries = await this.entryRepository.find({
            where: { userId },
        });
        const inRange = (date) => date >= startDate && date <= endDate;
        const dailyEntries = entries.filter((e) => inRange(e.date));
        const byDate = new Map();
        for (const entry of dailyEntries) {
            byDate.set(entry.date, entry);
        }
        const daily = [];
        let moodSum = 0;
        let ratedCount = 0;
        let best = null;
        let worst = null;
        for (let i = 0; i < 7; i++) {
            const date = this.addDays(startDate, i);
            const entry = byDate.get(date);
            daily.push({
                date,
                mood: entry?.mood ?? null,
                label: entry?.moodLabel ?? null,
                notes: entry?.notes ?? null,
            });
            if (entry) {
                moodSum += entry.mood;
                ratedCount += 1;
                if (!best || entry.mood > best.mood) {
                    best = { date, mood: entry.mood };
                }
                if (!worst || entry.mood < worst.mood) {
                    worst = { date, mood: entry.mood };
                }
            }
        }
        const averageMood = ratedCount > 0 ? moodSum / ratedCount : null;
        let moodTrend = null;
        if (ratedCount >= 4) {
            const firstHalf = daily.slice(0, 3).filter((d) => d.mood !== null);
            const secondHalf = daily.slice(3).filter((d) => d.mood !== null);
            if (firstHalf.length > 0 && secondHalf.length > 0) {
                const firstAvg = firstHalf.reduce((sum, d) => sum + d.mood, 0) /
                    firstHalf.length;
                const secondAvg = secondHalf.reduce((sum, d) => sum + d.mood, 0) /
                    secondHalf.length;
                const diff = secondAvg - firstAvg;
                if (diff > 0.5)
                    moodTrend = 'improving';
                else if (diff < -0.5)
                    moodTrend = 'declining';
                else
                    moodTrend = 'stable';
            }
        }
        return {
            startDate,
            endDate,
            entryCount: dailyEntries.length,
            averageMood: averageMood
                ? Math.round(averageMood * 10) / 10
                : null,
            moodTrend,
            bestDay: best
                ? {
                    date: best.date,
                    mood: best.mood,
                    label: MOOD_LABELS[best.mood],
                }
                : null,
            worstDay: worst
                ? {
                    date: worst.date,
                    mood: worst.mood,
                    label: MOOD_LABELS[worst.mood],
                }
                : null,
            daily,
        };
    }
    addDays(dateStr, days) {
        const [year, month, day] = dateStr.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        date.setDate(date.getDate() + days);
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
    toResponse(entry) {
        return new DaybookEntryResponseDto({
            id: entry.id,
            userId: entry.userId,
            date: entry.date,
            mood: entry.mood,
            moodLabel: entry.moodLabel,
            notes: entry.notes,
            createdAt: entry.createdAt,
            updatedAt: entry.updatedAt,
        });
    }
};
DaybookService = DaybookService_1 = __decorate([
    Injectable(),
    __param(0, InjectRepository(DaybookEntry)),
    __metadata("design:paramtypes", [Repository])
], DaybookService);
export { DaybookService };
//# sourceMappingURL=daybook.service.js.map