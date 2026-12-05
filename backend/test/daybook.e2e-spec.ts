import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

process.env.SQLITE_DB = ':memory:';

async function authenticate(app: INestApplication<App>): Promise<string> {
  await request(app.getHttpServer())
    .post('/auth/register')
    .send({ email: 'journal@example.com', name: 'Journal', password: 'secret123' })
    .expect(201);

  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: 'journal@example.com', password: 'secret123' })
    .expect(201);

  return res.body.accessToken;
}

describe('DaybookController (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    token = await authenticate(app);
  });

  afterEach(async () => {
    await app.close();
  });

  const baseEntry = {
    date: '2026-01-05',
    mood: 4,
    notes: 'Felt focused today.',
  };

  it('should create a journal entry (POST /daybook)', () => {
    return request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send(baseEntry)
      .expect(201)
      .expect((res) => {
        expect(res.body.id).toBeDefined();
        expect(res.body.mood).toBe(4);
        expect(res.body.moodLabel).toBe('Good');
        expect(res.body.notes).toBe('Felt focused today.');
      });
  });

  it('should list the user journal entries (GET /daybook)', async () => {
    await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send(baseEntry)
      .expect(201);
    await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseEntry, date: '2026-01-06', mood: 2 })
      .expect(201);

    return request(app.getHttpServer())
      .get('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveLength(2);
        expect(res.body.every((e: any) => e.moodLabel)).toBe(true);
      });
  });

  it('should get a single entry (GET /daybook/:id)', async () => {
    const created = await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send(baseEntry)
      .expect(201);

    return request(app.getHttpServer())
      .get(`/daybook/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.id).toBe(created.body.id);
        expect(res.body.date).toBe('2026-01-05');
      });
  });

  it('should update an entry (PATCH /daybook/:id)', async () => {
    const created = await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseEntry, mood: 3 })
      .expect(201);

    return request(app.getHttpServer())
      .patch(`/daybook/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ mood: 5, notes: 'Much better!' })
      .expect(200)
      .expect((res) => {
        expect(res.body.mood).toBe(5);
        expect(res.body.moodLabel).toBe('Great');
        expect(res.body.notes).toBe('Much better!');
      });
  });

  it('should delete an entry (DELETE /daybook/:id)', async () => {
    const created = await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send(baseEntry)
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/daybook/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    return request(app.getHttpServer())
      .get(`/daybook/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });

  it('should reject another user\'s entry', async () => {
    const created = await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send(baseEntry)
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'other@example.com', name: 'Other', password: 'secret123' })
      .expect(201);
    const otherRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'other@example.com', password: 'secret123' })
      .expect(201);
    const otherToken = otherRes.body.accessToken;

    return request(app.getHttpServer())
      .get(`/daybook/${created.body.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403);
  });

  it('should return a weekly insight (GET /daybook/weekly)', async () => {
    await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseEntry, date: '2026-01-05', mood: 2 })
      .expect(201);
    await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseEntry, date: '2026-01-06', mood: 3 })
      .expect(201);
    await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseEntry, date: '2026-01-07', mood: 4 })
      .expect(201);
    await request(app.getHttpServer())
      .post('/daybook')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseEntry, date: '2026-01-08', mood: 5 })
      .expect(201);

    return request(app.getHttpServer())
      .get('/daybook/weekly?startDate=2026-01-05')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.startDate).toBe('2026-01-05');
        expect(res.body.endDate).toBe('2026-01-11');
        expect(res.body.entryCount).toBe(4);
        expect(res.body.averageMood).toBe(3.5);
        expect(res.body.moodTrend).toBe('improving');
        expect(res.body.bestDay.mood).toBe(5);
        expect(res.body.worstDay.mood).toBe(2);
        expect(res.body.daily).toHaveLength(7);
      });
  });

  it('should require authentication (GET /daybook)', () => {
    return request(app.getHttpServer()).get('/daybook').expect(401);
  });
});
