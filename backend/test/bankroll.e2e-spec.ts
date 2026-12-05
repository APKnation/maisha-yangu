import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

process.env.SQLITE_DB = ':memory:';

async function authenticate(app: INestApplication<App>): Promise<string> {
  await request(app.getHttpServer())
    .post('/auth/register')
    .send({ email: 'roller@example.com', name: 'Roller', password: 'secret123' })
    .expect(201);

  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: 'roller@example.com', password: 'secret123' })
    .expect(201);

  return res.body.accessToken;
}

describe('BankrollController (e2e)', () => {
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

  it('should record a deposit and a withdrawal (POST /bankroll/deposit, /bankroll/withdrawal)', async () => {
    await request(app.getHttpServer())
      .post('/bankroll/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-05', amount: 100, method: 'card', notes: 'Top-up' })
      .expect(201);

    return request(app.getHttpServer())
      .post('/bankroll/withdrawal')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-06', amount: 30, method: 'cash', notes: 'ATM' })
      .expect(201);
  });

  it('should report the current balance (GET /bankroll/balance)', async () => {
    await request(app.getHttpServer())
      .post('/bankroll/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-05', amount: 100, method: 'card' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/bankroll/withdrawal')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-06', amount: 30, method: 'cash' })
      .expect(201);

    return request(app.getHttpServer())
      .get('/bankroll/balance')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.balance).toBe(70);
      });
  });

  it('should return totals for a date range (GET /bankroll/totals)', async () => {
    await request(app.getHttpServer())
      .post('/bankroll/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-05', amount: 100 })
      .expect(201);
    await request(app.getHttpServer())
      .post('/bankroll/deposit')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-08', amount: 50 })
      .expect(201);
    await request(app.getHttpServer())
      .post('/bankroll/withdrawal')
      .set('Authorization', `Bearer ${token}`)
      .send({ date: '2026-01-06', amount: 30 })
      .expect(201);

    return request(app.getHttpServer())
      .get('/bankroll/totals?startDate=2026-01-05&endDate=2026-01-06')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.deposits).toBe(100);
        expect(res.body.withdrawals).toBe(30);
        expect(res.body.net).toBe(70);
      });
  });
});
