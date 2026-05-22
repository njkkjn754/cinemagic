import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SelectedSeatDto } from './selected-seat.dto';

export class CreateBookingDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  sessionId: number;

  @ApiProperty({ type: [SelectedSeatDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedSeatDto)
  selectedSeats: SelectedSeatDto[];
}