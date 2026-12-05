import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

// Use a fresh in-memory database for every e2e file.
process.env.SQLITE_DB = ':memory:';

describe('AuthController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should register a new user (POST /auth/register)', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'alice@example.com', name: 'Alice', password: 'secret123' })
      .expect(201)
      .expect((res) => {
        expect(res.body.accessToken).toBeDefined();
        expect(res.body.user.email).toBe('alice@example.com');
        expect(res.body.user.id).toBeDefined();
      });
  });

  it('should reject a duplicate email (POST /auth/register)', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'bob@example.com', name: 'Bob', password: 'secret123' })
      .expect(201);

    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'bob@example.com', name: 'Bob 2', password: 'secret123' })
      .expect(409);
  });

  it('should log in and return an access token (POST /auth/login)', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'carol@example.com', name: 'Carol', password: 'secret123' })
      .expect(201);

    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'carol@example.com', password: 'secret123' })
      .expect(201)
      .expect((res) => {
        expect(res.body.accessToken).toBeDefined();
      });
  });

  it('should reject login with wrong credentials (POST /auth/login)', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'dave@example.com', name: 'Dave', password: 'secret123' })
      .expect(201);

    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'dave@example.com', password: 'wrong-password' })
      .expect(401);
  });

  it('should require authentication for protected routes (GET /auth/me)', () => {
    return request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('should return the current user with a valid token (GET /auth/me)', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'eve@example.com', name: 'Eve', password: 'secret123' })
      .expect(201);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'eve@example.com', password: 'secret123' })
      .expect(201);

    const token = loginRes.body.accessToken;

    return request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.email).toBe('eve@example.com');
      });
  });
});
