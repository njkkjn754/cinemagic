import { Controller, Get, Post, Body, Put, Delete, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('bookings')
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('session/:sessionId/seats')
  getBookedSeats(@Param('sessionId', ParseIntPipe) sessionId: number) {
    return this.bookingsService.getBookedSeatsForSession(sessionId);
  }

  @Get('my')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async getUserBookings(@Request() req: any) {
    return this.bookingsService.getUserBookings(req.user.id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  createBooking(@Request() req: any, @Body() dto: CreateBookingDto) {
    return this.bookingsService.createBooking(req.user.id, dto);
  }

  @Put(':id/pay')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  payBooking(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.bookingsService.payBooking(id, req.user.id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  cancelBooking(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.bookingsService.cancelBooking(id, req.user.id);
  }
}