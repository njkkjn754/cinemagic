import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findByMovie(movieId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { movieId },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
    return reviews.map(review => ({
      id: review.id,
      userId: review.userId,
      user: { name: review.user.name },
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
      movieId: review.movieId,
    }));
  }

  async create(userId: number, dto: CreateReviewDto) {
    const existing = await this.prisma.review.findFirst({
      where: { userId, movieId: dto.movieId },
    });
    if (existing) throw new ConflictException('Вы уже оставляли отзыв на этот фильм');

    const movie = await this.prisma.movie.findUnique({ where: { id: dto.movieId } });
    if (!movie) throw new NotFoundException('Фильм не найден');

    const review = await this.prisma.review.create({
      data: {
        userId,
        movieId: dto.movieId,
        rating: dto.rating,
        comment: dto.text || null,
      },
      include: { user: true },
    });

    return {
      id: review.id,
      userId: review.userId,
      user: { name: review.user.name },
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
      movieId: review.movieId,
    };
  }

  async delete(reviewId: number, userId: number, isAdmin: boolean) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Отзыв не найден');
    if (!isAdmin && review.userId !== userId) {
      throw new ForbiddenException('Вы можете удалить только свой отзыв');
    }
    await this.prisma.review.delete({ where: { id: reviewId } });
    return { success: true };
  }
}