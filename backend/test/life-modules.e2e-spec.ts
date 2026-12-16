import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp } from './app-under-test.js';

async function authenticate(app: INestApplication<App>): Promise<string> {
  await request(app.getHttpServer())
    .post('/auth/register')
    .send({ email: 'life@example.com', name: 'Life User', password: 'secret123' })
    .expect(201);

  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: 'life@example.com', password: 'secret123' })
    .expect(201);

  return res.body.accessToken as string;
}

describe('Life Modules & Cross-Service Relationships (e2e)', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeEach(async () => {
    app = await createTestApp();
    token = await authenticate(app);
  });

  afterEach(async () => {
    await app.close();
  });

  it('supports all 10 modules, cross-module syncing, and /stats/overview', async () => {
    const server = app.getHttpServer();
    const auth = { Authorization: `Bearer ${token}` };

    // 1. Goals
    const goalRes = await request(server)
      .post('/goals')
      .set(auth)
      .send({ timeframe: 'monthly', domain: 'financial', title: 'Save 500k', targetValue: 500000, unit: 'TSh' })
      .expect(201);

    // 2. Finance
    await request(server)
      .post('/finance')
      .set(auth)
      .send({ date: '2026-12-16', type: 'income', title: 'Salary', amount: 300000, goalId: goalRes.body.id })
      .expect(201);

    // 3. Household (item + log with Finance sync)
    const itemRes = await request(server)
      .post('/household/items')
      .set(auth)
      .send({ name: 'Rice', category: 'food', quantity: 2, unit: 'kg' })
      .expect(201);
    await request(server)
      .post('/household/logs')
      .set(auth)
      .send({ date: '2026-12-16', category: 'food_purchase', title: 'Buy Rice', quantity: 5, cost: 15000, itemId: itemRes.body.id, recordExpense: true })
      .expect(201);

    // 4. Health
    await request(server)
      .post('/health-logs')
      .set(auth)
      .send({ date: '2026-12-16', category: 'exercise', title: 'Morning Run', value: 30, unit: 'minutes' })
      .expect(201);

    // 5. Assets & 6. Transport
    const vehicleRes = await request(server)
      .post('/assets')
      .set(auth)
      .send({ name: 'Motorcycle', category: 'vehicle', purchaseValue: 2500000, currentValue: 2200000 })
      .expect(201);
    await request(server)
      .post('/transport')
      .set(auth)
      .send({ date: '2026-12-16', category: 'fuel', vehicleType: 'motorcycle', title: 'Fuel', distanceKm: 40, cost: 10000, assetId: vehicleRes.body.id, recordExpense: true })
      .expect(201);

    // 7. Business (Client -> Project -> Activity with Finance & Time sync)
    const clientRes = await request(server)
      .post('/business/clients')
      .set(auth)
      .send({ name: 'Acme Ltd' })
      .expect(201);
    const projectRes = await request(server)
      .post('/business/projects')
      .set(auth)
      .send({ title: 'Web App', clientId: clientRes.body.id, budget: 500000 })
      .expect(201);
    await request(server)
      .post('/business/activities')
      .set(auth)
      .send({ date: '2026-12-16', type: 'sale', title: 'Deposit Invoice', amount: 150000, durationMinutes: 90, projectId: projectRes.body.id, recordFinance: true, recordTime: true })
      .expect(201);

    // 8. Learning (with Time sync)
    await request(server)
      .post('/learning')
      .set(auth)
      .send({ date: '2026-12-16', category: 'book', title: 'NestJS Guide', durationMinutes: 45, status: 'completed', recordTime: true })
      .expect(201);

    // 9. Social (Contact -> Activity)
    const contactRes = await request(server)
      .post('/social/contacts')
      .set(auth)
      .send({ name: 'Amina', relationshipType: 'family' })
      .expect(201);
    await request(server)
      .post('/social/activities')
      .set(auth)
      .send({ date: '2026-12-16', category: 'family_visit', title: 'Weekend Visit', contactId: contactRes.body.id })
      .expect(201);

    // 10. Time
    await request(server)
      .post('/time')
      .set(auth)
      .send({ date: '2026-12-16', category: 'wake_up', title: 'Wake Up', startTime: '06:00', completed: true })
      .expect(201);

    // Overview
    const overview = await request(server)
      .get('/stats/overview?startDate=2026-12-01&endDate=2026-12-31')
      .set(auth)
      .expect(200);

    expect(overview.body.finance.income).toBe(450000);
    expect(overview.body.household.foodPurchaseCost).toBe(15000);
    expect(overview.body.health.workoutsCount).toBe(1);
    expect(overview.body.transport.fuelCost).toBe(10000);
    expect(overview.body.business.totalSales).toBe(150000);
    expect(overview.body.learning.booksCompleted).toBe(1);
    expect(overview.body.social.familyVisits).toBe(1);
    expect(overview.body.assets.totalCurrentValue).toBe(2200000);
    expect(overview.body.time.wakeUpTime).toBe('06:00');
    expect(overview.body.goals.activeGoals).toBe(1);
  });
});
