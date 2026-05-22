import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class SessionsService {
  constructor(private prisma: PrismaService) {}

  private formatSession(session: any) {
    return {
      id: session.id,
      movieId: session.movieId,
      movie: session.movie,
      hallId: session.hallId,
      startTime: session.startTime,
      endTime: session.endTime,
      ticketPrices: session.ticketPrices,
      createdAt: session.createdAt,
    };
  }

  async findAll() {
    const sessions = await this.prisma.session.findMany({
      include: { movie: true, ticketPrices: true },
    });
    return sessions.map(s => this.formatSession(s));
  }

  async findByMovie(movieId: number) {
    const sessions = await this.prisma.session.findMany({
      where: { movieId },
      include: { movie: true, ticketPrices: true },
    });
    return sessions.map(s => this.formatSession(s));
  }

  async findOne(id: number) {
    const session = await this.prisma.session.findUnique({
      where: { id },
      include: { movie: true, ticketPrices: true },
    });
    if (!session) throw new NotFoundException('Сеанс не найден');
    return this.formatSession(session);
  }

  private async checkConflict(hallId: string, startTime: Date, endTime: Date, excludeId?: number) {
    const where: any = {
      hallId,
      startTime: { lt: endTime },
      endTime: { gt: startTime },
    };
    if (excludeId) where.id = { not: excludeId };
    const conflict = await this.prisma.session.findFirst({ where });
    return !!conflict;
  }

  async create(dto: CreateSessionDto) {
    const movie = await this.prisma.movie.findUnique({ where: { id: dto.movieId } });
    if (!movie) throw new NotFoundException('Фильм не найден');

    const startTime = new Date(dto.startTime);
    const endTime = new Date(startTime.getTime() + movie.duration * 60000);

    const conflict = await this.checkConflict(dto.hallId, startTime, endTime);
    if (conflict) throw new ConflictException('В этом зале уже есть сеанс в указанное время');

    const session = await this.prisma.session.create({
      data: {
        movieId: dto.movieId,
        hallId: dto.hallId,
        startTime,
        endTime,
        ticketPrices: {
          createMany: {
            data: Object.entries(dto.ticketPrices).map(([seatType, price]) => ({
              seatType,
              price,
            })),
          },
        },
      },
      include: { ticketPrices: true, movie: true },
    });

    return this.formatSession(session);
  }

  async update(id: number, dto: UpdateSessionDto) {
    const existing = await this.prisma.session.findUnique({
      where: { id },
      include: { movie: true },
    });
    if (!existing) throw new NotFoundException('Сеанс не найден');

    let startTime = dto.startTime ? new Date(dto.startTime) : existing.startTime;
    let movieId = dto.movieId || existing.movieId;
    let hallId = dto.hallId || existing.hallId;

    const movie = await this.prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) throw new NotFoundException('Фильм не найден');

    const endTime = new Date(startTime.getTime() + movie.duration * 60000);
    const conflict = await this.checkConflict(hallId, startTime, endTime, id);
    if (conflict) throw new ConflictException('Конфликт с другим сеансом');

    if (dto.ticketPrices) {
      await this.prisma.ticketPrice.deleteMany({ where: { sessionId: id } });
      await this.prisma.ticketPrice.createMany({
        data: Object.entries(dto.ticketPrices).map(([seatType, price]) => ({
          sessionId: id,
          seatType,
          price,
        })),
      });
    }

    const session = await this.prisma.session.update({
      where: { id },
      data: {
        movieId,
        hallId,
        startTime,
        endTime,
      },
      include: { ticketPrices: true, movie: true },
    });

    return this.formatSession(session);
  }

  async delete(id: number) {
    await this.findOne(id);
    return this.prisma.session.delete({ where: { id } });
  }
}