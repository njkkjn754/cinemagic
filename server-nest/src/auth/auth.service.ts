import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { publishEmailMessage } from '../utils/rabbitmq';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwtService: JwtService) {}

  async register(email: string, password: string, name: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('Пользователь с таким email уже существует');

    const hashed = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: { email, password: hashed, name, isAdmin: false },
    });
    publishEmailMessage(email, name).catch(console.error);
    const token = this.jwtService.sign({ id: user.id, isAdmin: user.isAdmin });
    return { user: { id: user.id, email, name, isAdmin: user.isAdmin }, token };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Неверный email или пароль');
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedException('Неверный email или пароль');
    const token = this.jwtService.sign({ id: user.id, isAdmin: user.isAdmin });
    return { user: { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin }, token };
  }

  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('Пользователь не найден');
    return { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin };
  }
}