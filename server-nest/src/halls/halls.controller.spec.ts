import { Test, TestingModule } from '@nestjs/testing';
import { HallsController } from './halls.controller';
import { HallsService } from './halls.service';

describe('HallsController', () => {
  let controller: HallsController;
  let service: HallsService;

  const mockService = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HallsController],
      providers: [{ provide: HallsService, useValue: mockService }],
    }).compile();

    controller = module.get<HallsController>(HallsController);
    service = module.get<HallsService>(HallsService);
    jest.clearAllMocks();
  });

  test('findAll returns all halls', async () => {
    const result = [{ id: 'small', name: 'Малый зал' }];
    mockService.findAll.mockResolvedValue(result);
    expect(await controller.findAll()).toBe(result);
  });

  test('findOne returns hall by id', async () => {
    const result = { id: 'large' };
    mockService.findOne.mockResolvedValue(result);
    expect(await controller.findOne('large')).toBe(result);
    expect(mockService.findOne).toHaveBeenCalledWith('large');
  });

  test('create creates a hall', async () => {
    const dto = { id: 'vip', name: 'VIP', capacity: 20 };
    const result = { id: 'vip' };
    mockService.create.mockResolvedValue(result);
    expect(await controller.create(dto)).toBe(result);
    expect(mockService.create).toHaveBeenCalledWith(dto);
  });

  test('update updates a hall', async () => {
    const dto = { capacity: 60 };
    const result = { id: 'small' };
    mockService.update.mockResolvedValue(result);
    expect(await controller.update('small', dto)).toBe(result);
    expect(mockService.update).toHaveBeenCalledWith('small', dto);
  });
});