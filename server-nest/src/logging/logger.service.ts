import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LoggerService {
  constructor(private prisma: PrismaService) {}

  async logRequest(data: {
    level: string;
    message: string;
    method: string;
    url: string;
    statusCode: number;
    userId?: number;
    ip: string;
    userAgent: string;
    stack?: string;
  }) {
    await this.prisma.log.create({ data });
  }
}