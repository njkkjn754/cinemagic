import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSessions } from '../utils/sessionUtils';
import { getMovieById } from '../utils/movieUtils';
import { getBookedSeatsForSession, addBooking } from '../utils/bookingUtils';
import { generateHallLayout, generateSeats, getSeatTypeName } from '../utils/hallLayouts';
import './BookingPage.css';

const BookingPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [movie, setMovie] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const allSessions = await getSessions();
        const currentSession = allSessions.find(s => s.id === parseInt(sessionId));
        if (!currentSession) throw new Error('Сеанс не найден');
        setSession(currentSession);

        const currentMovie = await getMovieById(currentSession.movieId);
        setMovie(currentMovie);

        const bookedSeats = await getBookedSeatsForSession(parseInt(sessionId));
        const hallLayout = generateHallLayout(currentSession.hall);
        const generatedSeats = generateSeats(hallLayout, currentSession.ticketPrices, bookedSeats);
        setSeats(generatedSeats);
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
  }, [sessionId]);

  const handleSeatClick = (seat) => {
    if (!seat.available) return;
    const isSelected = selectedSeats.find(s => s.id === seat.id);
    if (isSelected) setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    else setSelectedSeats([...selectedSeats, seat]);
  };

  const getTotalPrice = () => selectedSeats.reduce((total, seat) => total + seat.price, 0);

  const handleBooking = async () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!currentUser.id) {
      alert('Для бронирования необходимо войти в систему!');
      navigate('/login');
      return;
    }
    try {
      await addBooking({
        sessionId: parseInt(sessionId),
        userId: currentUser.id,
        movieTitle: movie.title,
        sessionDateTime: session.startDateTime,
        hall: session.hall,
        selectedSeats: selectedSeats,
        totalPrice: getTotalPrice()
      });
      navigate('/my-tickets');
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка при бронировании!');
    }
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const groupedSeats = seats.reduce((groups, seat) => {
    if (!groups[seat.row]) groups[seat.row] = [];
    groups[seat.row].push(seat);
    return groups;
  }, {});

  if (!session || !movie) return (
    <div className="booking-not-found">
      <h2>Сеанс не найден</h2>
      <button onClick={() => navigate('/')} className="btn btn-primary1">Вернуться на главную</button>
    </div>
  );

  return (
    <div className="booking-page">
      <div className="booking-header">
        <h1>Бронирование билетов</h1>
        <button onClick={() => navigate(-1)} className="btn btn-secondary1">Назад</button>
      </div>
      <div className="booking-info">
        <div className="movie-info">
          <h2>{movie.title}</h2>
          <p><strong>Дата и время:</strong> {formatDateTime(session.startDateTime)}</p>
          <p><strong>Зал:</strong> {generateHallLayout(session.hall).name}</p>
          <p><strong>Продолжительность:</strong> {movie.duration ? `${Math.floor(movie.duration / 60)}ч ${movie.duration % 60}м` : 'Не указана'}</p>
        </div>
      </div>
      <div className="cinema-hall">
        <div className="screen">ЭКРАН</div>
        <div className="seats-container">
          {Object.keys(groupedSeats).map(rowNumber => (
            <div key={rowNumber} className="seat-row">
              <div className="row-number">Ряд {rowNumber}</div>
              <div className="seats">
                {groupedSeats[rowNumber].map(seat => (
                  <button key={seat.id}
                    className={`seat ${seat.type} ${!seat.available ? 'occupied' : ''} ${selectedSeats.find(s => s.id === seat.id) ? 'selected' : ''}`}
                    onClick={() => handleSeatClick(seat)} disabled={!seat.available}>
                    {seat.number}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="seats-legend">
        <h4>Обозначения:</h4>
        <div className="legend-items">
          <div className="legend-item"><div className="seat-example standard"></div><span>Стандарт</span></div>
          <div className="legend-item"><div className="seat-example premium"></div><span>Премиум</span></div>
          <div className="legend-item"><div className="seat-example luxury"></div><span>Люкс</span></div>
          <div className="legend-item"><div className="seat-example vip"></div><span>VIP</span></div>
          <div className="legend-item"><div className="seat-example occupied"></div><span>Занято</span></div>
          <div className="legend-item"><div className="seat-example selected"></div><span>Выбрано</span></div>
        </div>
      </div>
      <div className="booking-controls">
        <div className="selected-seats">
          <h3>Выбранные места:</h3>
          {selectedSeats.length === 0 ? <p>Места не выбраны</p> :
            <div className="selected-seats-list">
              {selectedSeats.map(seat => (
                <span key={seat.id} className="selected-seat-tag">Ряд {seat.row}, Место {seat.number} ({getSeatTypeName(seat.type)}) - {seat.price} byn.</span>
              ))}
            </div>
          }
        </div>
        <div className="booking-summary">
          <div className="total-price"><strong>Общая стоимость: {getTotalPrice()} byn.</strong></div>
          <button onClick={handleBooking} className="btn btn-primary1 book-btn" disabled={selectedSeats.length === 0}>Забронировать</button>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;