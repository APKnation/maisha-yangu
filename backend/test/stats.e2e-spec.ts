import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

process.env.SQLITE_DB = ':memory:';

async function authenticate(app: INestApplication<App>): Promise<string> {
  await request(app.getHttpServer())
    .post('/auth/register')
    .send({ email: 'stat@example.com', name: 'Stat', password: 'secret123' })
    .expect(201);

  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: 'stat@example.com', password: 'secret123' })
    .expect(201);

  return res.body.accessToken;
}

describe('StatsController (e2e)', () => {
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
  };

  beforeEach(async () => {
    await request(app.getHttpServer())
      .post('/sessions')
      .set('Authorization', `Bearer ${token}`)
      .send(baseSession)
      .expect(201);

    await request(app.getHttpServer())
      .post('/bankroll/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-05', amount: 200 })
      .expect(201);
    await request(app.getHttpServer())
      .post('/bankroll/withdrawal')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-05', amount: 40 })
      .expect(201);
  });

  it('should return a daily summary (GET /stats/daily)', () => {
    return request(app.getHttpServer())
      .get('/stats/daily?date=2026-01-05')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.date).toBe('2026-01-05');
        expect(res.body.sessions).toBe(1);
        expect(res.body.buyIn).toBe(100);
        expect(res.body.cashOut).toBe(150);
        expect(res.body.profit).toBe(50);
        expect(res.body.deposits).toBe(200);
        expect(res.body.withdrawals).toBe(40);
        expect(res.body.netBankroll).toBe(160);
      });
  });

  it('should return a range summary (GET /stats/range)', () => {
    return request(app.getHttpServer())
      .get('/stats/range?startDate=2026-01-05&endDate=2026-01-05')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.startDate).toBe('2026-01-05');
        expect(res.body.endDate).toBe('2026-01-05');
        expect(res.body.sessions).toBe(1);
        expect(res.body.profit).toBe(50);
        expect(res.body.netBankroll).toBe(160);
      });
  });
});
