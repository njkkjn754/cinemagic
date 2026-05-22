import { ApiProperty } from '@nestjs/swagger';

export class SessionEntity {
  @ApiProperty()
  id: number;

  @ApiProperty()
  movieId: number;

  @ApiProperty()
  hallId: string;

  @ApiProperty()
  startTime: Date;

  @ApiProperty()
  endTime: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ type: 'object', additionalProperties: { type: 'number' } })
  ticketPrices?: Record<string, number>;
}