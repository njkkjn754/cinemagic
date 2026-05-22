import { Test, TestingModule } from '@nestjs/testing';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

describe('MoviesController', () => {
  let controller: MoviesController;
  let service: MoviesService;

  const mockMoviesService = {
    findAll: jest.fn(),
    findActive: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [{ provide: MoviesService, useValue: mockMoviesService }],
    }).compile();

    controller = module.get<MoviesController>(MoviesController);
    service = module.get<MoviesService>(MoviesService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  test('findAll returns all movies', async () => {
    const result = [{ id: 1, title: 'Film' }];
    mockMoviesService.findAll.mockResolvedValue(result);
    expect(await controller.findAll()).toBe(result);
  });

  test('findActive returns active movies', async () => {
    const result = [{ id: 2 }];
    mockMoviesService.findActive.mockResolvedValue(result);
    expect(await controller.findActive()).toBe(result);
  });

  test('findOne returns movie by id', async () => {
    const result = { id: 1 };
    mockMoviesService.findOne.mockResolvedValue(result);
    expect(await controller.findOne(1)).toBe(result);
    expect(mockMoviesService.findOne).toHaveBeenCalledWith(1);
  });

  test('create creates a movie', async () => {
    const dto = new CreateMovieDto();
    const result = { id: 3 };
    mockMoviesService.create.mockResolvedValue(result);
    expect(await controller.create(dto)).toBe(result);
    expect(mockMoviesService.create).toHaveBeenCalledWith(dto);
  });

  test('update updates a movie', async () => {
    const dto = new UpdateMovieDto();
    const result = { id: 1 };
    mockMoviesService.update.mockResolvedValue(result);
    expect(await controller.update(1, dto)).toBe(result);
    expect(mockMoviesService.update).toHaveBeenCalledWith(1, dto);
  });

  test('remove deletes a movie', async () => {
    const result = { statusCode: 204, message: 'Фильм удалён' };
    mockMoviesService.delete.mockResolvedValue(undefined);
    expect(await controller.remove(1)).toEqual(result);
    expect(mockMoviesService.delete).toHaveBeenCalledWith(1);
  });
});