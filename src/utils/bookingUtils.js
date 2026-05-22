import api from './api';

export const getBookings = async () => {
  const response = await api.get('/bookings/my');
  return response.data.map(booking => ({
    id: booking.id,
    sessionId: booking.sessionId,
    userId: booking.userId,
    movieTitle: booking.session.movie.title,
    sessionDateTime: booking.session.startTime,
    hall: booking.session.hallId,
    selectedSeats: booking.bookedSeats.map(seat => ({
      id: `${seat.seatRow}-${seat.seatNumber}`,
      row: seat.seatRow,
      number: seat.seatNumber,
      type: seat.seatType,
      price: seat.price
    })),
    totalPrice: booking.totalPrice,
    status: booking.status,
    createdAt: booking.bookingTime,
    paidAt: booking.paidAt
  }));
};

export const getUserBookings = async (userId) => {
  return getBookings();
};

export const getBookedSeatsForSession = async (sessionId) => {
  const response = await api.get(`/bookings/session/${sessionId}/seats`);
  return response.data.map(seat => ({
    row: seat.row,
    seat: seat.number,
    type: seat.type
  }));
};

export const addBooking = async (bookingData) => {
  const payload = {
    sessionId: bookingData.sessionId,
    selectedSeats: bookingData.selectedSeats.map(seat => ({
      row: seat.row,
      number: seat.number,
      type: seat.type
    }))
  };
  const response = await api.post('/bookings', payload);
  return response.data;
};

export const payBooking = async (bookingId, userId) => {
  const response = await api.put(`/bookings/${bookingId}/pay`);
  return response.data;
};

export const cancelBooking = async (bookingId, userId) => {
  const response = await api.delete(`/bookings/${bookingId}`);
  return response.data;
};

export const isSessionPast = (sessionDateTime) => {
  return new Date(sessionDateTime) < new Date();
};