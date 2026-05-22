import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { UpdateHallDto } from './dto/update-hall.dto';

@Injectable()
export class HallsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.hall.findMany();
  }

  async findOne(id: string) {
    const hall = await this.prisma.hall.findUnique({ where: { id } });
    if (!hall) throw new NotFoundException('Зал не найден');
    return hall;
  }

  async create(createHallDto: CreateHallDto) {
    return this.prisma.hall.create({ data: createHallDto });
  }

  async update(id: string, updateHallDto: UpdateHallDto) {
    await this.findOne(id);
    return this.prisma.hall.update({
      where: { id },
      data: updateHallDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.hall.delete({ where: { id } });
  }
}