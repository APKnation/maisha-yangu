import { DaybookService } from './daybook.service.js';
import { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';
import { DaybookEntryResponseDto } from './dto/daybook-entry-response.dto.js';
import { WeeklyInsight } from './daybook.service.js';
export declare class DaybookController {
    private readonly daybookService;
    constructor(daybookService: DaybookService);
    create(user: {
        id: string;
    }, createDaybookEntryDto: CreateDaybookEntryDto): Promise<DaybookEntryResponseDto>;
    findAll(user: {
        id: string;
    }): Promise<DaybookEntryResponseDto[]>;
    findOne(user: {
        id: string;
    }, id: string): Promise<DaybookEntryResponseDto>;
    update(user: {
        id: string;
    }, id: string, updateDaybookEntryDto: UpdateDaybookEntryDto): Promise<DaybookEntryResponseDto>;
    remove(user: {
        id: string;
    }, id: string): Promise<{
        message: string;
    }>;
    getWeeklyInsight(user: {
        id: string;
    }, startDate: string): Promise<WeeklyInsight>;
}
