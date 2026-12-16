import type { ClientProxy } from '@nestjs/microservices';
import { DaybookService } from './daybook.service.js';
import type { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import type { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';
type Owned = {
    userId: string;
    id: string;
};
export declare class DaybookController {
    private readonly daybook;
    private readonly sessions;
    constructor(daybook: DaybookService, sessions: ClientProxy);
    ping(): string;
    create(data: {
        userId: string;
        dto: CreateDaybookEntryDto;
    }): Promise<import("./dto/daybook-entry-response.dto.js").DaybookEntryResponseDto>;
    findAll({ userId }: {
        userId: string;
    }): Promise<import("./dto/daybook-entry-response.dto.js").DaybookEntryResponseDto[]>;
    findOne({ id, userId }: Owned): Promise<import("./dto/daybook-entry-response.dto.js").DaybookEntryResponseDto>;
    update(data: Owned & {
        dto: UpdateDaybookEntryDto;
    }): Promise<import("./dto/daybook-entry-response.dto.js").DaybookEntryResponseDto>;
    remove({ id, userId }: Owned): Promise<{
        message: string;
    }>;
    weekly(data: {
        userId: string;
        startDate: string;
    }): Promise<{
        sessionProfit: number | null;
        daily: {
            sessions: number | null;
            profit: number | null;
            date: string;
            mood: import("./daybook-entry.entity.js").MoodRating | null;
            label: string | null;
            notes: string | null;
        }[];
        startDate: string;
        endDate: string;
        entryCount: number;
        averageMood: number | null;
        moodTrend: "improving" | "declining" | "stable" | null;
        bestDay: {
            date: string;
            mood: import("./daybook-entry.entity.js").MoodRating;
            label: string;
        } | null;
        worstDay: {
            date: string;
            mood: import("./daybook-entry.entity.js").MoodRating;
            label: string;
        } | null;
    }>;
}
export {};
