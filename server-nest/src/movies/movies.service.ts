import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';

@Injectable()
export class MoviesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.movie.findMany();
  }

  async findActive() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.prisma.movie.findMany({
      where: { endDate: { gte: today } },
    });
  }

  async findOne(id: number) {
    const movie = await this.prisma.movie.findUnique({ where: { id } });
    if (!movie) throw new NotFoundException('Фильм не найден');
    return movie;
  }

  async create(dto: CreateMovieDto) {
    return this.prisma.movie.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        genre: dto.genre,
        duration: Number(dto.duration),
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        actors: dto.actors ?? null,
        imageUrl: dto.imageUrl ?? null,
      },
    });
  }

  async update(id: number, dto: UpdateMovieDto) {
    await this.findOne(id);
    return this.prisma.movie.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        genre: dto.genre,
        duration: dto.duration ? Number(dto.duration) : undefined,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        actors: dto.actors,
        imageUrl: dto.imageUrl,
      },
    });
  }

  async delete(id: number) {
    await this.findOne(id);
    return this.prisma.movie.delete({ where: { id } });
  }
}