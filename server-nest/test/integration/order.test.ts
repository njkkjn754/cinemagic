import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { clearDatabase, seedTestData, disconnect } from './helpers/db.helper';

describe('Integration: Оформление заказа', () => {
  let app: INestApplication;
  let userToken: string;
  let sessionId: number;

  beforeAll(async () => {
    await clearDatabase();
    const { user, session } = await seedTestData();
    sessionId = session.id;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'user123' });
    userToken = loginRes.body.token;
  });

  afterAll(async () => {
    await app.close();
    await disconnect();
  });

  describe('Бронирование мест', () => {
    test('Создание бронирования для авторизованного пользователя', async () => {
      const bookingData = {
        sessionId,
        selectedSeats: [
          { row: 4, number: 5, type: 'standard' },
          { row: 4, number: 6, type: 'premium' },
        ],
      };
      const response = await request(app.getHttpServer())
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData);
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.status).toBe('active');
      expect(response.body.totalPrice).toBe(12 + 15);
      expect(response.body.bookedSeats.length).toBe(2);
    });

    test('Нельзя забронировать уже занятые места', async () => {
      const bookingData = {
        sessionId,
        selectedSeats: [{ row: 4, number: 5, type: 'standard' }],
      };
      const response = await request(app.getHttpServer())
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData);
      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(/заняты/i);
    });

    test('Неавторизованный пользователь не может бронировать', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/bookings')
        .send({ sessionId, selectedSeats: [{ row: 1, number: 1, type: 'standard' }] });
      expect(response.status).toBe(401);
    });
  });

  describe('Оплата бронирования', () => {
    let bookingId: number;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ sessionId, selectedSeats: [{ row: 5, number: 10, type: 'standard' }] });
      bookingId = res.body.id;
    });

    test('Оплата переводит статус в paid', async () => {
      const response = await request(app.getHttpServer())
        .put(`/api/bookings/${bookingId}/pay`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('paid');
      expect(response.body.paidAt).toBeDefined();
    });

    test('Повторная оплата того же бронирования невозможна', async () => {
      const response = await request(app.getHttpServer())
        .put(`/api/bookings/${bookingId}/pay`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/уже оплачено/i);
    });
  });

  describe('Отмена бронирования', () => {
    let bookingToCancel: number;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ sessionId, selectedSeats: [{ row: 6, number: 1, type: 'premium' }] });
      bookingToCancel = res.body.id;
    });

    test('Отмена активного бронирования', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/bookings/${bookingToCancel}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('cancelled');
    });

    test('Отмена уже отменённого бронирования невозможна', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/api/bookings/${bookingToCancel}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(response.status).toBe(400);
      expect(response.body.message).toMatch(/уже отменено/i);
    });
  });

  describe('Просмотр своих бронирований', () => {
    test('GET /api/bookings/my возвращает список бронирований пользователя', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/bookings/my')
        .set('Authorization', `Bearer ${userToken}`);
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      const booking = response.body[0];
      expect(booking).toHaveProperty('id');
      expect(booking).toHaveProperty('status');
      expect(booking).toHaveProperty('totalPrice');
      expect(booking).toHaveProperty('bookedSeats');
    });
  });
});