import { ApiProperty } from '@nestjs/swagger';

export class ReviewEntity {
  @ApiProperty()
  id: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  movieId: number;

  @ApiProperty()
  rating: number;

  @ApiProperty({ required: false })
  comment: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ required: false })
  userName?: string;
}