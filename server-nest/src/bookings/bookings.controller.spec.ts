import { Test, TestingModule } from '@nestjs/testing';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

describe('BookingsController', () => {
  let controller: BookingsController;
  let service: BookingsService;

  const mockService = {
    getUserBookings: jest.fn(),
    getBookedSeatsForSession: jest.fn(),
    createBooking: jest.fn(),
    payBooking: jest.fn(),
    cancelBooking: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [{ provide: BookingsService, useValue: mockService }],
    }).compile();

    controller = module.get<BookingsController>(BookingsController);
    service = module.get<BookingsService>(BookingsService);
  });

  test('getUserBookings returns user bookings', async () => {
    const req = { user: { id: 1 } };
    const result = [{ id: 1 }];
    mockService.getUserBookings.mockResolvedValue(result);
    expect(await controller.getUserBookings(req)).toBe(result);
    expect(mockService.getUserBookings).toHaveBeenCalledWith(1);
  });

  test('getBookedSeats returns taken seats', async () => {
    const result = [{ row: 1, number: 5 }];
    mockService.getBookedSeatsForSession.mockResolvedValue(result);
    expect(await controller.getBookedSeats(10)).toBe(result);
    expect(mockService.getBookedSeatsForSession).toHaveBeenCalledWith(10);
  });

  test('createBooking creates a booking', async () => {
    const req = { user: { id: 1 } };
    const dto = { sessionId: 1, selectedSeats: [] };
    const result = { id: 5 };
    mockService.createBooking.mockResolvedValue(result);
    expect(await controller.createBooking(req, dto)).toBe(result);
    expect(mockService.createBooking).toHaveBeenCalledWith(1, dto);
  });

  test('payBooking pays a booking', async () => {
    const req = { user: { id: 1 } };
    const result = { id: 5, status: 'paid' };
    mockService.payBooking.mockResolvedValue(result);
    expect(await controller.payBooking(5, req)).toBe(result);
    expect(mockService.payBooking).toHaveBeenCalledWith(5, 1);
  });

  test('cancelBooking cancels a booking', async () => {
    const req = { user: { id: 1 } };
    const result = { id: 5, status: 'cancelled' };
    mockService.cancelBooking.mockResolvedValue(result);
    expect(await controller.cancelBooking(5, req)).toBe(result);
    expect(mockService.cancelBooking).toHaveBeenCalledWith(5, 1);
  });
});