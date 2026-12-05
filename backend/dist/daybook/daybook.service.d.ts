import { Repository } from 'typeorm';
import { DaybookEntry } from './daybook-entry.entity.js';
import type { MoodRating } from './daybook-entry.entity.js';
import { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';
import { DaybookEntryResponseDto } from './dto/daybook-entry-response.dto.js';
export interface WeeklyInsight {
    startDate: string;
    endDate: string;
    entryCount: number;
    averageMood: number | null;
    moodTrend: 'improving' | 'declining' | 'stable' | null;
    bestDay: {
        date: string;
        mood: MoodRating;
        label: string;
    } | null;
    worstDay: {
        date: string;
        mood: MoodRating;
        label: string;
    } | null;
    daily: Array<{
        date: string;
        mood: MoodRating | null;
        label: string | null;
        notes: string | null;
    }>;
}
export declare class DaybookService {
    private readonly entryRepository;
    private readonly logger;
    constructor(entryRepository: Repository<DaybookEntry>);
    create(userId: string, createDaybookEntryDto: CreateDaybookEntryDto): Promise<DaybookEntryResponseDto>;
    findAll(userId: string): Promise<DaybookEntryResponseDto[]>;
    findOne(id: string, userId: string): Promise<DaybookEntryResponseDto>;
    findByDate(userId: string, date: string): Promise<DaybookEntryResponseDto | null>;
    update(id: string, userId: string, updateDaybookEntryDto: UpdateDaybookEntryDto): Promise<DaybookEntryResponseDto>;
    remove(id: string, userId: string): Promise<void>;
    getWeeklyInsight(userId: string, startDate: string): Promise<WeeklyInsight>;
    private addDays;
    private toResponse;
}
