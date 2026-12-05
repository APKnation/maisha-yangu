import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DaybookEntry, MOOD_LABELS } from './daybook-entry.entity.js';
import type { MoodRating } from './daybook-entry.entity.js';
import { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';
import { DaybookEntryResponseDto } from './dto/daybook-entry-response.dto.js';

export interface WeeklyInsight {
  startDate: string; // YYYY-MM-DD (first day of the requested week)
  endDate: string; // YYYY-MM-DD (startDate + 6 days)
  entryCount: number;
  averageMood: number | null;
  moodTrend: 'improving' | 'declining' | 'stable' | null;
  bestDay: { date: string; mood: MoodRating; label: string } | null;
  worstDay: { date: string; mood: MoodRating; label: string } | null;
  daily: Array<{
    date: string;
    mood: MoodRating | null;
    label: string | null;
    notes: string | null;
  }>;
}

@Injectable()
export class DaybookService {
  private readonly logger = new Logger(DaybookService.name);

  constructor(
    @InjectRepository(DaybookEntry)
    private readonly entryRepository: Repository<DaybookEntry>,
  ) {}

  async create(
    userId: string,
    createDaybookEntryDto: CreateDaybookEntryDto,
  ): Promise<DaybookEntryResponseDto> {
    const existing = await this.entryRepository.findOne({
      where: { userId, date: createDaybookEntryDto.date },
    });
    if (existing) {
      throw new ConflictException(
        `You already have a journal entry for ${createDaybookEntryDto.date}. Update it instead.`,
      );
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

  async findAll(userId: string): Promise<DaybookEntryResponseDto[]> {
    const entries = await this.entryRepository.find({
      where: { userId },
      order: { date: 'DESC' },
    });
    return entries.map((e) => this.toResponse(e));
  }

  async findOne(id: string, userId: string): Promise<DaybookEntryResponseDto> {
    const entry = await this.entryRepository.findOne({ where: { id } });
    if (!entry) {
      throw new NotFoundException(`Journal entry with ID "${id}" not found.`);
    }
    if (entry.userId !== userId) {
      throw new ForbiddenException('You do not own this journal entry.');
    }
    return this.toResponse(entry);
  }

  async findByDate(
    userId: string,
    date: string,
  ): Promise<DaybookEntryResponseDto | null> {
    const entry = await this.entryRepository.findOne({ where: { userId, date } });
    if (!entry) return null;
    return this.toResponse(entry);
  }

  async update(
    id: string,
    userId: string,
    updateDaybookEntryDto: UpdateDaybookEntryDto,
  ): Promise<DaybookEntryResponseDto> {
    const entry = await this.entryRepository.findOne({ where: { id } });
    if (!entry) {
      throw new NotFoundException(`Journal entry with ID "${id}" not found.`);
    }
    if (entry.userId !== userId) {
      throw new ForbiddenException('You do not own this journal entry.');
    }

    // If the date changed, make sure the new date isn't already taken by another entry.
    if (
      updateDaybookEntryDto.date &&
      updateDaybookEntryDto.date !== entry.date
    ) {
      const existing = await this.entryRepository.findOne({
        where: { userId, date: updateDaybookEntryDto.date },
      });
      if (existing) {
        throw new ConflictException(
          `You already have a journal entry for ${updateDaybookEntryDto.date}.`,
        );
      }
    }

    Object.assign(entry, updateDaybookEntryDto, {
      notes: updateDaybookEntryDto.notes ?? entry.notes,
    });
    const saved = await this.entryRepository.save(entry);
    this.logger.log(`Daybook entry updated: ${saved.id}`);

    return this.toResponse(saved);
  }

  async remove(id: string, userId: string): Promise<void> {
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

  async getWeeklyInsight(
    userId: string,
    startDate: string,
  ): Promise<WeeklyInsight> {
    const endDate = this.addDays(startDate, 6);

    const entries = await this.entryRepository.find({
      where: { userId },
    });

    const inRange = (date: string) => date >= startDate && date <= endDate;
    const dailyEntries = entries.filter((e) => inRange(e.date));

    // Build a map for quick lookup by date.
    const byDate = new Map<string, DaybookEntry>();
    for (const entry of dailyEntries) {
      byDate.set(entry.date, entry);
    }

    const daily = [];
    let moodSum = 0;
    let ratedCount = 0;
    let best: { date: string; mood: MoodRating } | null = null;
    let worst: { date: string; mood: MoodRating } | null = null;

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

    // Trend: compare average mood of first half vs second half of the week.
    let moodTrend: WeeklyInsight['moodTrend'] = null;
    if (ratedCount >= 4) {
      const firstHalf = daily.slice(0, 3).filter((d) => d.mood !== null);
      const secondHalf = daily.slice(3).filter((d) => d.mood !== null);
      if (firstHalf.length > 0 && secondHalf.length > 0) {
        const firstAvg =
          firstHalf.reduce((sum, d) => sum + (d.mood! as number), 0) /
          firstHalf.length;
        const secondAvg =
          secondHalf.reduce((sum, d) => sum + (d.mood! as number), 0) /
          secondHalf.length;
        const diff = secondAvg - firstAvg;
        if (diff > 0.5) moodTrend = 'improving';
        else if (diff < -0.5) moodTrend = 'declining';
        else moodTrend = 'stable';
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

  private addDays(dateStr: string, days: number): string {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + days);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private toResponse(entry: DaybookEntry): DaybookEntryResponseDto {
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
}
