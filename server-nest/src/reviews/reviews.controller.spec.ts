import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';

describe('ReviewsController', () => {
  let controller: ReviewsController;
  let service: ReviewsService;

  const mockService = {
    findByMovie: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReviewsController],
      providers: [{ provide: ReviewsService, useValue: mockService }],
    }).compile();

    controller = module.get<ReviewsController>(ReviewsController);
    service = module.get<ReviewsService>(ReviewsService);
  });

  test('findByMovie returns reviews for movie', async () => {
    const result = [{ id: 1, comment: 'Good' }];
    mockService.findByMovie.mockResolvedValue(result);
    expect(await controller.findByMovie(1)).toBe(result);
    expect(mockService.findByMovie).toHaveBeenCalledWith(1);
  });

  test('create creates a review', async () => {
    const req = { user: { id: 1 } };
    const dto = { movieId: 1, rating: 9, text: 'Nice' };
    const result = { id: 2 };
    mockService.create.mockResolvedValue(result);
    expect(await controller.create(req, dto)).toBe(result);
    expect(mockService.create).toHaveBeenCalledWith(1, dto);
  });

  test('delete deletes a review', async () => {
    const req = { user: { id: 1, isAdmin: false } };
    mockService.delete.mockResolvedValue(undefined);
    expect(await controller.delete(3, req)).toEqual({ statusCode: 204, message: 'Отзыв удалён' });
    expect(mockService.delete).toHaveBeenCalledWith(3, 1, false);
  });
});