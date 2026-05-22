import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsDateString, IsObject, IsIn } from 'class-validator';

export class CreateSessionDto {
  @ApiProperty()
  @IsInt()
  movieId: number;

  @ApiProperty({ enum: ['small', 'large', 'vip'] })
  @IsString()
  @IsIn(['small', 'large', 'vip'])
  hallId: string;

  @ApiProperty()
  @IsDateString()
  startTime: string;

  @ApiProperty()
  @IsObject()
  ticketPrices: Record<string, number>;
}