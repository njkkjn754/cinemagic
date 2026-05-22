import React, { useState, useEffect, useCallback } from 'react';
import { getUserBookings, payBooking, cancelBooking, isSessionPast } from '../utils/bookingUtils';
import './MyTickets.css';

const MyTickets = () => {
  const [bookings, setBookings] = useState([]);
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  const loadBookings = useCallback(async () => {
    try {
      const userBookings = await getUserBookings(currentUser.id);
      setBookings(userBookings);
    } catch (error) {
      console.error('Ошибка загрузки бронирований:', error);
    }
  }, [currentUser.id]);

  useEffect(() => {
    if (currentUser.id) loadBookings();
  }, [loadBookings, currentUser.id]);

  const handlePayBooking = async (bookingId) => {
    if (window.confirm('Вы уверены, что хотите оплатить это бронирование?')) {
      try {
        await payBooking(bookingId, currentUser.id);
        alert('Оплата успешно проведена.');
        loadBookings();
      } catch (err) {
        alert(err.response?.data?.message || 'Ошибка оплаты');
      }
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Вы уверены, что хотите отменить это бронирование?')) {
      try {
        await cancelBooking(bookingId, currentUser.id);
        alert('Бронирование отменено!');
        loadBookings();
      } catch (err) {
        alert(err.response?.data?.message || 'Не удалось отменить бронирование.');
      }
    }
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getStatusText = (booking) => {
    const sessionPast = isSessionPast(booking.sessionDateTime);
    if (booking.status === 'paid') return sessionPast ? 'Прошедший сеанс' : 'Оплачен';
    if (booking.status === 'active') return 'Ожидает оплаты';
    if (booking.status === 'completed') return 'Прошедший сеанс';
    return 'Неизвестно';
  };

  const getStatusClass = (booking) => {
    const sessionPast = isSessionPast(booking.sessionDateTime);
    if (booking.status === 'paid') return sessionPast ? 'status-completed' : 'status-paid';
    if (booking.status === 'active') return 'status-active';
    if (booking.status === 'completed') return 'status-completed';
    return 'status-default';
  };

  const sortedBookings = [...bookings].sort((a, b) => {
    const order = { active: 1, paid: 2, completed: 3 };
    return (order[a.status] || 4) - (order[b.status] || 4) || new Date(a.sessionDateTime) - new Date(b.sessionDateTime);
  });

  return (
    <div className="my-tickets">
      <h1>Мои билеты</h1>
      {sortedBookings.length === 0 ? (
        <div className="no-tickets"><p>У вас нет забронированных билетов.</p></div>
      ) : (
        <div className="bookings-list">
          {sortedBookings.map(booking => {
            const sessionPast = isSessionPast(booking.sessionDateTime);
            const isActive = booking.status === 'active';
            const isPaid = booking.status === 'paid';
            const isCompleted = booking.status === 'completed';
            return (
              <div key={booking.id} className={`booking-card ${getStatusClass(booking)}`}>
                <div className="booking-header">
                  <div className="booking-title">
                    <h3>{booking.movieTitle}</h3>
                    <span className="booking-date">{formatDateTime(booking.sessionDateTime)}</span>
                  </div>
                  <div className="booking-status">
                    <span className={`status-badge ${getStatusClass(booking)}`}>{getStatusText(booking)}</span>
                  </div>
                </div>
                <div className="booking-details">
                  <div className="detail-column">
                    <p><strong>Зал:</strong> {booking.hall}</p>
                    <p><strong>Места:</strong> {booking.selectedSeats.map(seat => `Ряд ${seat.row} Место ${seat.number}`).join(', ')}</p>
                  </div>
                  <div className="detail-column">
                    <p><strong>Количество мест:</strong> {booking.selectedSeats.length}</p>
                    <p><strong>Общая стоимость:</strong> {booking.totalPrice} byn.</p>
                    <p><strong>Дата бронирования:</strong> {formatDateTime(booking.createdAt)}</p>
                  </div>
                </div>
                <div className="booking-actions">
                  {isActive && !sessionPast && (
                    <>
                      <button className="btn btn-primary5" onClick={() => handlePayBooking(booking.id)}>Оплатить</button>
                      <button className="btn btn-secondary5" onClick={() => handleCancelBooking(booking.id)}>Отменить</button>
                    </>
                  )}
                  {isPaid && !sessionPast && (
                    <button className="btn btn-secondary5" onClick={() => handleCancelBooking(booking.id)}>Вернуть билет</button>
                  )}
                  {(sessionPast || isCompleted) && <div className="past-session-note">Этот сеанс уже состоялся</div>}
                </div>
                {isPaid && booking.paidAt && (
                  <div className="payment-info"><p><strong>Оплачено:</strong> {formatDateTime(booking.paidAt)}</p></div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTickets;