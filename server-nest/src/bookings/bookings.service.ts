import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async getUserBookings(userId: number) {
    const bookings = await this.prisma.booking.findMany({
      where: { userId, status: { not: 'cancelled' } },
      include: {
        bookedSeats: true,
        session: {
          include: { movie: true },
        },
      },
      orderBy: { bookingTime: 'desc' },
    });

    return bookings.map((booking) => ({
      id: booking.id,
      userId: booking.userId,
      sessionId: booking.sessionId,
      status: booking.status,
      totalPrice: booking.totalPrice,
      bookingTime: booking.bookingTime,
      paidAt: booking.paidAt,
      session: {
        movie: {
          title: booking.session.movie.title,
        },
        startTime: booking.session.startTime,
        hallId: booking.session.hallId,
      },
      bookedSeats: booking.bookedSeats.map((seat) => ({
        seatRow: seat.seatRow,
        seatNumber: seat.seatNumber,
        seatType: seat.seatType,
        price: seat.price,
      })),
    }));
  }

  async getBookedSeatsForSession(sessionId: number) {
    const bookings = await this.prisma.booking.findMany({
      where: { sessionId, status: { in: ['active', 'paid'] } },
      include: { bookedSeats: true },
    });
    return bookings.flatMap((booking) =>
      booking.bookedSeats.map((seat) => ({
        row: seat.seatRow,
        number: seat.seatNumber,
        type: seat.seatType,
      })),
    );
  }

  async createBooking(userId: number, dto: CreateBookingDto) {
    const session = await this.prisma.session.findUnique({
      where: { id: dto.sessionId },
      include: { ticketPrices: true, movie: true },
    });
    if (!session) throw new NotFoundException('Сеанс не найден');
    if (new Date(session.startTime) < new Date()) throw new BadRequestException('Сеанс уже начался');

    const bookedSeats = await this.getBookedSeatsForSession(dto.sessionId);
    const requested = dto.selectedSeats.map((s) => `${s.row}-${s.number}`);
    const conflict = bookedSeats.filter((b) => requested.includes(`${b.row}-${b.number}`));
    if (conflict.length) throw new ConflictException('Некоторые места уже заняты');

    let totalPrice = 0;
    const seatsData = [];
    for (const seat of dto.selectedSeats) {
      const priceObj = session.ticketPrices.find((tp) => tp.seatType === seat.type);
      const price = priceObj ? priceObj.price : 0;
      totalPrice += price;
      seatsData.push({
        seatRow: seat.row,
        seatNumber: seat.number,
        seatType: seat.type,
        price,
      });
    }

    const booking = await this.prisma.booking.create({
      data: {
        userId,
        sessionId: dto.sessionId,
        status: 'active',
        totalPrice,
        bookedSeats: { create: seatsData },
      },
      include: {
        bookedSeats: true,
        session: {
          include: { movie: true },
        },
      },
    });

    return {
      id: booking.id,
      userId: booking.userId,
      sessionId: booking.sessionId,
      status: booking.status,
      totalPrice: booking.totalPrice,
      bookingTime: booking.bookingTime,
      paidAt: booking.paidAt,
      session: {
        movie: {
          title: booking.session.movie.title,
        },
        startTime: booking.session.startTime,
        hallId: booking.session.hallId,
      },
      bookedSeats: booking.bookedSeats.map((seat) => ({
        seatRow: seat.seatRow,
        seatNumber: seat.seatNumber,
        seatType: seat.seatType,
        price: seat.price,
      })),
    };
  }

  async payBooking(bookingId: number, userId: number) {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, userId },
      include: { session: true },
    });
    if (!booking) throw new NotFoundException('Бронирование не найдено');
    if (booking.status !== 'active') throw new BadRequestException('Бронирование уже оплачено или отменено');
    if (new Date(booking.session.startTime) < new Date()) throw new BadRequestException('Сеанс уже прошёл, оплата невозможна');

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'paid', paidAt: new Date() },
      include: {
        bookedSeats: true,
        session: {
          include: { movie: true },
        },
      },
    });

    return {
      id: updated.id,
      userId: updated.userId,
      sessionId: updated.sessionId,
      status: updated.status,
      totalPrice: updated.totalPrice,
      bookingTime: updated.bookingTime,
      paidAt: updated.paidAt,
      session: {
        movie: {
          title: updated.session.movie.title,
        },
        startTime: updated.session.startTime,
        hallId: updated.session.hallId,
      },
      bookedSeats: updated.bookedSeats.map((seat) => ({
        seatRow: seat.seatRow,
        seatNumber: seat.seatNumber,
        seatType: seat.seatType,
        price: seat.price,
      })),
    };
  }

  async cancelBooking(bookingId: number, userId: number) {
    const booking = await this.prisma.booking.findFirst({
      where: { id: bookingId, userId },
      include: { session: true },
    });
    if (!booking) throw new NotFoundException('Бронирование не найдено');
    if (booking.status === 'cancelled') throw new BadRequestException('Бронирование уже отменено');

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'cancelled' },
      include: {
        bookedSeats: true,
        session: {
          include: { movie: true },
        },
      },
    });

    return {
      id: updated.id,
      userId: updated.userId,
      sessionId: updated.sessionId,
      status: updated.status,
      totalPrice: updated.totalPrice,
      bookingTime: updated.bookingTime,
      paidAt: updated.paidAt,
      session: {
        movie: {
          title: updated.session.movie.title,
        },
        startTime: updated.session.startTime,
        hallId: updated.session.hallId,
      },
      bookedSeats: updated.bookedSeats.map((seat) => ({
        seatRow: seat.seatRow,
        seatNumber: seat.seatNumber,
        seatType: seat.seatType,
        price: seat.price,
      })),
    };
  }
}