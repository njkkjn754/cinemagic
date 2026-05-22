import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { clearDatabase, seedTestData, disconnect } from './helpers/db.helper';

describe('Integration: Просмотр справочной информации', () => {
  let app: INestApplication;

  beforeAll(async () => {
    await clearDatabase();
    await seedTestData();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await disconnect();
  });

  test('GET /api/movies/active', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/movies/active')
      .expect(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body[0]).toHaveProperty('title', 'Test Movie');
  });

  test('GET /api/halls', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/halls')
      .expect(200);
    expect(response.body.length).toBe(2);
    expect(response.body.find((h: any) => h.id === 'small')).toHaveProperty('name', 'Малый зал');
    expect(response.body.find((h: any) => h.id === 'large')).toHaveProperty('name', 'Большой зал');
  });

  test('GET /api/sessions', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/sessions')
      .expect(200);
    expect(Array.isArray(response.body)).toBe(true);
    const session = response.body.find((s: any) => s.movie?.title === 'Test Movie');
    expect(session).toBeDefined();
    expect(session.ticketPrices).toBeDefined();
    expect(session.ticketPrices.length).toBe(2);
    expect(session.ticketPrices).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ seatType: 'standard', price: 12 }),
        expect.objectContaining({ seatType: 'premium', price: 15 }),
      ])
    );
  });

  test('GET /api/movies/:id', async () => {
    const moviesRes = await request(app.getHttpServer()).get('/api/movies');
    const movieId = moviesRes.body[0].id;
    const response = await request(app.getHttpServer())
      .get(`/api/movies/${movieId}`)
      .expect(200);
    expect(response.body).toHaveProperty('title', 'Test Movie');
    expect(response.body).toHaveProperty('duration', 120);
  });
});