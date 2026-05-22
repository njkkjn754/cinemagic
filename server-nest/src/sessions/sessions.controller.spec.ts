import { Test, TestingModule } from '@nestjs/testing';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';

describe('SessionsController', () => {
  let controller: SessionsController;
  let service: SessionsService;

  const mockService = {
    findAll: jest.fn(),
    findByMovie: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SessionsController],
      providers: [{ provide: SessionsService, useValue: mockService }],
    }).compile();

    controller = module.get<SessionsController>(SessionsController);
    service = module.get<SessionsService>(SessionsService);
  });

  test('findAll returns all sessions', async () => {
    const result = [{ id: 1 }];
    mockService.findAll.mockResolvedValue(result);
    expect(await controller.findAll()).toBe(result);
  });

  test('findOne returns session by id', async () => {
    const result = { id: 2 };
    mockService.findOne.mockResolvedValue(result);
    expect(await controller.findOne(2)).toBe(result);
    expect(mockService.findOne).toHaveBeenCalledWith(2);
  });

  test('create creates a session', async () => {
    const dto = { movieId: 1, hallId: 'small', startTime: '2025-12-31T18:00:00Z', ticketPrices: {} };
    const result = { id: 3 };
    mockService.create.mockResolvedValue(result);
    expect(await controller.create(dto)).toBe(result);
    expect(mockService.create).toHaveBeenCalledWith(dto);
  });

  test('update updates a session', async () => {
    const dto = { startTime: '2025-12-31T20:00:00Z' };
    const result = { id: 4 };
    mockService.update.mockResolvedValue(result);
    expect(await controller.update(4, dto)).toBe(result);
    expect(mockService.update).toHaveBeenCalledWith(4, dto);
  });

  test('delete deletes a session', async () => {
    mockService.delete.mockResolvedValue(undefined);
    expect(await controller.remove(5)).toEqual({ statusCode: 204, message: 'Сеанс удалён' });
    expect(mockService.delete).toHaveBeenCalledWith(5);
  });
});