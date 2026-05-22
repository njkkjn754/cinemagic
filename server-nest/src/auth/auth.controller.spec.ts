import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    login: jest.fn(),
    getMe: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a user and return 201', async () => {
      const dto = { email: 'test@test.com', password: '123', name: 'Test' };
      const result = { user: { id: 1, ...dto }, token: 'jwt' };
      mockAuthService.register.mockResolvedValue(result);
      expect(await controller.register(dto)).toBe(result);
      expect(mockAuthService.register).toHaveBeenCalledWith(dto.email, dto.password, dto.name);
    });
  });

  describe('login', () => {
    it('should login and return token', async () => {
      const dto = { email: 'test@test.com', password: '123' };
      const result = { user: { id: 1, email: dto.email, name: 'Test' }, token: 'jwt' };
      mockAuthService.login.mockResolvedValue(result);
      expect(await controller.login(dto)).toBe(result);
      expect(mockAuthService.login).toHaveBeenCalledWith(dto.email, dto.password);
    });
  });

  describe('getMe', () => {
    it('should return user data', async () => {
      const req = { user: { id: 1 } };
      const userData = { id: 1, email: 'test@test.com', name: 'Test', isAdmin: false };
      mockAuthService.getMe.mockResolvedValue(userData);
      expect(await controller.getMe(req)).toBe(userData);
      expect(mockAuthService.getMe).toHaveBeenCalledWith(1);
    });
  });
});