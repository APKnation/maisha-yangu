import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

process.env.SQLITE_DB = ':memory:';

async function authenticate(app: INestApplication<App>): Promise<string> {
  await request(app.getHttpServer())
    .post('/auth/register')
    .send({ email: 'player@example.com', name: 'Player', password: 'secret123' })
    .expect(201);

  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: 'player@example.com', password: 'secret123' })
    .expect(201);

  return res.body.accessToken;
}

describe('SessionsController (e2e)', () => {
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

  const baseSession = {
    date: '2026-01-05',
    gameType: 'cash' as const,
    stakes: '$1/$2',
    buyIn: 100,
    cashOut: 150,
    durationMinutes: 120,
    location: 'Casino',
    notes: 'Good session',
  };

  it('should create a session (POST /sessions)', () => {
    return request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send(baseSession)
      .expect(201)
      .expect((res) => {
        expect(res.body.id).toBeDefined();
        expect(res.body.profit).toBe(50);
        expect(res.body.userId).toBeDefined();
      });
  });

  it('should list the user sessions (GET /sessions)', async () => {
    await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send(baseSession)
      .expect(201);
    await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseSession, date: '2026-01-06', gameType: 'tournament' })
      .expect(201);

    return request(app.getHttpServer())
      .get('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveLength(2);
        expect(res.body.every((s: any) => !!s.gameType)).toBe(true);
      });
  });

  it('should get a single session (GET /sessions/:id)', async () => {
    const created = await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send(baseSession)
      .expect(201);

    return request(app.getHttpServer())
      .get(`/sessions/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.id).toBe(created.body.id);
        expect(res.body.date).toBe('2026-01-05');
      });
  });

  it('should update a session (PATCH /sessions/:id)', async () => {
    const created = await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseSession, cashOut: null })
      .expect(201);

    return request(app.getHttpServer())
      .patch(`/sessions/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ cashOut: 200 })
      .expect(200)
      .expect((res) => {
        expect(res.body.cashOut).toBe(200);
        expect(res.body.profit).toBe(100);
      });
  });

  it('should delete a session (DELETE /sessions/:id)', async () => {
    const created = await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send(baseSession)
      .expect(201);

    await request(app.getHttpServer())
      .delete(`/sessions/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    return request(app.getHttpServer())
      .get(`/sessions/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });

  it('should reject access to another user\'s session', async () => {
    const created = await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send(baseSession)
      .expect(201);

    // Register and log in as a second user.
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
      .get(`/sessions/${created.body.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403);
  });
});
