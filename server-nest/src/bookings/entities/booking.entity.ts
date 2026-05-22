import { ApiProperty } from '@nestjs/swagger';
import { SelectedSeatDto } from '../dto/selected-seat.dto';

export class BookingEntity {
  @ApiProperty()
  id: number;

  @ApiProperty()
  userId: number;

  @ApiProperty()
  sessionId: number;

  @ApiProperty()
  status: string;

  @ApiProperty()
  totalPrice: number;

  @ApiProperty({ required: false })
  paidAt: Date | null;

  @ApiProperty()
  bookingTime: Date;

  @ApiProperty({ type: [SelectedSeatDto] })
  bookedSeats: SelectedSeatDto[];
}