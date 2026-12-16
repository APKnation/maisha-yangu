import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { createTestApp } from './app-under-test.js';

async function signIn(app: INestApplication<App>, email: string) {
  const res = await request(app.getHttpServer())
    .post('/auth/register')
    .send({ email, name: 'Test Player', password: 'secret123' })
    .expect(201);
  const auth = { Authorization: `Bearer ${res.body.accessToken}` };
  return { auth, id: res.body.user.id as string };
}

describe('Cross-service behaviour', () => {
  let app: INestApplication<App>;
  const day = '2026-01-05';

  beforeEach(async () => {
    app = await createTestApp();
  });

  afterEach(async () => {
    await app.close();
  });

  const session = {
    date: day,
    gameType: 'cash',
    stakes: '$1/$2',
    buyIn: 100,
    cashOut: 160,
  };

  it('links sessions to the bankroll, journal and stats', async () => {
    const http = app.getHttpServer();
    const { auth } = await signIn(app, 'link@example.com');
    await request(http)
      .post('/bankroll/deposit')
      .set(auth)
      .send({ date: day, amount: 500 })
      .expect(201);
    const created = await request(http)
      .post('/sessions')
      .set(auth)
      .send(session)
      .expect(201);
    await request(http)
      .post('/daybook')
      .set(auth)
      .send({ date: day, mood: 4 })
      .expect(201);

    const balance = await request(http).get('/bankroll/balance').set(auth);
    expect(balance.body).toEqual({
      balance: 560,
      cashFlow: 500,
      sessionProfit: 60,
    });

    const week = await request(http)
      .get(`/daybook/weekly?startDate=${day}`)
      .set(auth);
    expect(week.body.daily[0]).toMatchObject({ sessions: 1, profit: 60 });

    const range = await request(http)
      .get(`/stats/range?startDate=${day}&endDate=${day}`)
      .set(auth);
    expect(range.body.roi).toBe(60);
    expect(range.body.moodPerformance).toEqual([
      { mood: 4, label: 'Good', days: 1, sessions: 1, profit: 60 },
    ]);

    // Re-opening the session removes its result everywhere.
    await request(http)
      .patch(`/sessions/${created.body.id}`)
      .set(auth)
      .send({ cashOut: null })
      .expect(200);
    const reopened = await request(http).get('/bankroll/balance').set(auth);
    expect(reopened.body.balance).toBe(500);
  });

  it('validates input and protects other profiles', async () => {
    const http = app.getHttpServer();
    const { auth } = await signIn(app, 'one@example.com');
    const other = await signIn(app, 'two@example.com');

    await request(http).get(`/users/${other.id}`).set(auth).expect(403);
    await request(http).get('/stats/daily').set(auth).expect(400);
    await request(http).get('/daybook/weekly').set(auth).expect(400);
    await request(http).get('/sessions/not-a-uuid').set(auth).expect(400);
    const me = await request(http).get('/auth/me').set(auth).expect(200);
    expect(me.body.name).toBe('Test Player');
    expect(me.body.password).toBeUndefined();
  });

  it('reports health', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('When the sessions service is down', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp(['SESSIONS']);
  });

  afterAll(async () => {
    await app.close();
  });

  it('answers 503 where results are required and degrades elsewhere', async () => {
    const http = app.getHttpServer();
    const { auth } = await signIn(app, 'down@example.com');
    await request(http).get('/bankroll/balance').set(auth).expect(503);
    const week = await request(http)
      .get('/daybook/weekly?startDate=2026-01-05')
      .set(auth)
      .expect(200);
    expect(week.body.sessionProfit).toBeNull();
    const health = await request(http).get('/health').expect(503);
    expect(health.body.services.sessions).toBe('down');
  });
});
