import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { DaybookService } from './daybook.service.js';
import { DaybookEntry } from './daybook-entry.entity.js';
import { CreateDaybookEntryDto } from './dto/create-daybook-entry.dto.js';
import { UpdateDaybookEntryDto } from './dto/update-daybook-entry.dto.js';

describe('DaybookService', () => {
  let service: DaybookService;
  let entryRepository: Repository<DaybookEntry>;
  const userId = 'user-1';
  const otherUserId = 'user-2';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [DaybookEntry],
          synchronize: true,
          logging: false,
        }),
        TypeOrmModule.forFeature([DaybookEntry]),
      ],
      providers: [DaybookService],
    }).compile();

    service = module.get(DaybookService);
    entryRepository = module.get(getRepositoryToken(DaybookEntry));
  });

  const baseDto: CreateDaybookEntryDto = {
    date: '2026-01-05',
    mood: 4,
    notes: 'Felt focused today.',
  };

  it('should create an entry', async () => {
    const entry = await service.create(userId, baseDto);

    expect(entry.id).toBeDefined();
    expect(entry.userId).toBe(userId);
    expect(entry.date).toBe('2026-01-05');
    expect(entry.mood).toBe(4);
    expect(entry.moodLabel).toBe('Good');
    expect(entry.notes).toBe('Felt focused today.');
  });

  it('should reject a duplicate entry for the same date', async () => {
    await service.create(userId, baseDto);
    await expect(
      service.create(userId, { ...baseDto, mood: 3 }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('should list entries for the owning user only', async () => {
    await service.create(userId, baseDto);
    await service.create(userId, { ...baseDto, date: '2026-01-06', mood: 2 });
    await service.create(otherUserId, baseDto);

    const all = await service.findAll(userId);
    expect(all).toHaveLength(2);
    expect(all.every((e) => e.userId === userId)).toBe(true);
  });

  it('should find an entry by date', async () => {
    await service.create(userId, baseDto);

    const found = await service.findByDate(userId, '2026-01-05');
    expect(found?.mood).toBe(4);

    await expect(service.findByDate(userId, '2026-01-09')).resolves.toBeNull();
  });

  it('should enforce ownership on findOne/update/remove', async () => {
    const created = await service.create(userId, baseDto);

    await expect(
      service.findOne(created.id, otherUserId),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      service.findOne('does-not-exist', userId),
    ).rejects.toBeInstanceOf(NotFoundException);

    const updateDto: UpdateDaybookEntryDto = { mood: 5 };
    await expect(
      service.update(created.id, otherUserId, updateDto),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      service.update('does-not-exist', userId, updateDto),
    ).rejects.toBeInstanceOf(NotFoundException);

    await expect(
      service.remove(created.id, otherUserId),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('should update an entry and change its date safely', async () => {
    const created = await service.create(userId, baseDto);
    const updateDto: UpdateDaybookEntryDto = {
      date: '2026-01-07',
      mood: 5,
      notes: 'Much better.',
    };
    const updated = await service.update(created.id, userId, updateDto);

    expect(updated.date).toBe('2026-01-07');
    expect(updated.mood).toBe(5);
    expect(updated.notes).toBe('Much better.');
    expect(updated.moodLabel).toBe('Great');
  });

  it('should reject updating to a date already taken', async () => {
    await service.create(userId, baseDto);
    await service.create(userId, { ...baseDto, date: '2026-01-06', mood: 2 });

    const created = await service.create(userId, {
      ...baseDto,
      date: '2026-01-08',
      mood: 3,
    });
    await expect(
      service.update(created.id, userId, { date: '2026-01-06' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('should remove an entry', async () => {
    const created = await service.create(userId, baseDto);
    await service.remove(created.id, userId);

    await expect(
      service.findOne(created.id, userId),
    ).rejects.toBeInstanceOf(NotFoundException);

    const count = await entryRepository.count();
    expect(count).toBe(0);
  });

  it('should compute a weekly insight', async () => {
    await service.create(userId, {
      ...baseDto,
      date: '2026-01-05',
      mood: 2,
      notes: 'Meh.',
    });
    await service.create(userId, {
      ...baseDto,
      date: '2026-01-06',
      mood: 3,
      notes: 'Better.',
    });
    await service.create(userId, {
      ...baseDto,
      date: '2026-01-07',
      mood: 4,
      notes: 'Good day.',
    });
    await service.create(userId, {
      ...baseDto,
      date: '2026-01-08',
      mood: 5,
      notes: 'Great day.',
    });

    const insight = await service.getWeeklyInsight(userId, '2026-01-05');

    expect(insight.startDate).toBe('2026-01-05');
    expect(insight.endDate).toBe('2026-01-11');
    expect(insight.entryCount).toBe(4);
    expect(insight.averageMood).toBe(3.5); // (2+3+4+5)/4
    expect(insight.moodTrend).toBe('improving'); // first half 3, second half 5
    expect(insight.bestDay?.mood).toBe(5);
    expect(insight.bestDay?.label).toBe('Great');
    expect(insight.worstDay?.mood).toBe(2);
    expect(insight.worstDay?.label).toBe('Terrible');
    expect(insight.daily).toHaveLength(7);
    expect(insight.daily[0].date).toBe('2026-01-05');
    expect(insight.daily[0].mood).toBe(2);
    expect(insight.daily[1].date).toBe('2026-01-06');
    expect(insight.daily[2].date).toBe('2026-01-07');
    expect(insight.daily[3].date).toBe('2026-01-08');
    // Days with no entry.
    expect(insight.daily[4].mood).toBeNull();
    expect(insight.daily[5].mood).toBeNull();
    expect(insight.daily[6].mood).toBeNull();
  });

  it('should return null average when no entries in range', async () => {
    const insight = await service.getWeeklyInsight(userId, '2026-01-20');
    expect(insight.entryCount).toBe(0);
    expect(insight.averageMood).toBeNull();
    expect(insight.moodTrend).toBeNull();
    expect(insight.bestDay).toBeNull();
    expect(insight.worstDay).toBeNull();
  });
});
