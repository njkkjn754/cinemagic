import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getMovieById } from '../utils/movieUtils';
import { getSessionsByMovie, getHallInfo } from '../utils/sessionUtils';
import { getReviewsForMovie, addReview, deleteReview, calculateAverageRating, hasUserReviewedMovie } from '../utils/reviewUtils';
import './MovieDetails.css';

const MovieDetails = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [userHasReviewed, setUserHasReviewed] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 7, text: '' });
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const isAdmin = localStorage.getItem('isAdmin') === 'true';

  const formatTime = (minutes) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}ч ${mins}м`;
  };

  const loadData = useCallback(async () => {
    try {
      const movieData = await getMovieById(id);
      setMovie(movieData);

      const sessionsData = await getSessionsByMovie(id);
      const now = new Date();
      const activeSessions = sessionsData.filter(s => new Date(s.startDateTime) > now);
      setSessions(activeSessions);

      const reviewsData = await getReviewsForMovie(id);
      setReviews(reviewsData);

      const avg = await calculateAverageRating(id);
      setAverageRating(avg);

      if (isLoggedIn) {
        const hasReviewed = await hasUserReviewedMovie(currentUser.id, id);
        setUserHasReviewed(hasReviewed);
      }
    } catch (error) {
      console.error('Ошибка загрузки:', error);
    }
  }, [id, isLoggedIn, currentUser.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
  };

  const groupSessionsByDate = () => {
    const grouped = {};
    const sorted = [...sessions].sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));
    sorted.forEach(session => {
      const date = new Date(session.startDateTime).toLocaleDateString('ru-RU');
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(session);
    });
    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));
    });
    return grouped;
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      alert('Для оставления отзыва необходимо войти в систему!');
      navigate('/login');
      return;
    }
    try {
      await addReview({
        movieId: parseInt(id),
        userId: currentUser.id,
        userName: currentUser.name,
        rating: newReview.rating,
        text: newReview.text.trim(),
        movieTitle: movie.title
      });
      setNewReview({ rating: 7, text: '' });
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Ошибка при добавлении отзыва');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот отзыв?')) {
      try {
        await deleteReview(reviewId, currentUser.id, isAdmin);
        loadData();
      } catch (error) {
        alert('Не удалось удалить отзыв.');
      }
    }
  };

  const groupedSessions = groupSessionsByDate();

  const StarRating = ({ rating, onRatingChange, readonly = false }) => (
    <div className="star-rating">
      <div className="stars">
        {[1,2,3,4,5,6,7,8,9,10].map(star => (
          <button key={star} type="button" className={`star-btn ${rating >= star ? 'filled' : 'empty'}`}
            onClick={() => !readonly && onRatingChange && onRatingChange(star)} disabled={readonly}>
            ★
          </button>
        ))}
      </div>
      <span className="rating-value">{rating}/10</span>
    </div>
  );

  if (!movie) return (
    <div className="movie-not-found">
      <h2>Фильм не найден</h2>
      <Link to="/" className="btn btn-primary">Вернуться на главную</Link>
    </div>
  );

  return (
    <div className="movie-details">
      <div className="movie-hero">
        <div className="movie-poster"><img src={movie.imageUrl} alt={movie.title} /></div>
        <div className="movie-info">
          <h1>{movie.title}</h1>
          <div className="movie-meta-info">
            <div className="meta-item"><span className="meta-label">Жанр:</span><span className="meta-value">{movie.genre}</span></div>
            <div className="meta-item"><span className="meta-label">Рейтинг:</span>
              <span className="meta-value">
                <div className="average-rating">
                  <StarRating rating={averageRating} readonly />
                  <span className="reviews-count">({reviews.length} отзывов)</span>
                </div>
              </span>
            </div>
            {movie.duration && <div className="meta-item"><span className="meta-label">Продолжительность:</span><span className="meta-value">{formatTime(movie.duration)}</span></div>}
            <div className="meta-item"><span className="meta-label">Период показа:</span><span className="meta-value">{formatDate(movie.startDate)} - {formatDate(movie.endDate)}</span></div>
            <div className="meta-item">
              <span className="meta-label">В ролях:</span>
              <span className="meta-value">
                {Array.isArray(movie.actors) ? movie.actors.join(', ') : (movie.actors || '')}
              </span>
            </div>
          </div>
          <div className="movie-description-full"><h3>Описание</h3><p>{movie.description}</p></div>
        </div>
      </div>

      <div className="sessions-section">
        <h2>Сеансы</h2>
        {sessions.length === 0 ? <div className="no-sessions"><p>На данный момент сеансов для этого фильма нет.</p></div> :
          <div className="sessions-calendar">
            {Object.keys(groupedSessions).map(date => (
              <div key={date} className="session-day">
                <h3 className="session-date">{date}</h3>
                <div className="session-times">
                  {groupedSessions[date].map(session => {
                    const hallInfo = getHallInfo(session.hall);
                    return (
                      <div key={session.id} className="session-time-slot">
                        <div className="time-info">
                          <span className="time">{formatDateTime(session.startDateTime).split(', ')[1]}</span>
                          <span className="hall">{hallInfo.name}</span>
                        </div>
                        <div className="session-prices">
                          {Object.entries(session.ticketPrices).map(([type, price]) => (
                            <span key={type} className="ticket-price-tag">{price} byn.</span>
                          ))}
                        </div>
                        <button className="btn btn-primary1 book-session-btn" onClick={() => navigate(`/booking/${session.id}`)}>Забронировать</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        }
      </div>

      <div className="reviews-section">
        <h2>Отзывы ({reviews.length})</h2>
        {isLoggedIn && !userHasReviewed && (
          <div className="add-review-form">
            <h3>Оставить отзыв</h3>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group"><label>Ваша оценка:</label><StarRating rating={newReview.rating} onRatingChange={(r) => setNewReview({...newReview, rating: r})} /></div>
              <div className="form-group"><label>Текст отзыва:</label><textarea value={newReview.text} onChange={(e) => setNewReview({...newReview, text: e.target.value})} rows="4" placeholder="Поделитесь своими впечатлениями о фильме." required /></div>
              <button type="submit" className="btn btn-primary1">Отправить отзыв</button>
            </form>
          </div>
        )}
        {reviews.length === 0 ? <div className="no-reviews"><p>Пока нет отзывов. Будьте первым!</p></div> :
          <div className="reviews-list">
            {reviews.map(review => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <div className="review-user"><span className="user-name">{review.userName}</span><span className="review-date">{new Date(review.createdAt).toLocaleDateString('ru-RU')}</span></div>
                  <div className="review-rating"><span className="rating-value">{review.rating}/10</span></div>
                </div>
                <div className="review-text"><p>{review.text}</p></div>
                {(currentUser.id === review.userId || isAdmin) && (
                  <div className="review-actions"><button className="btn btn-delete1" onClick={() => handleDeleteReview(review.id)}>Удалить</button></div>
                )}
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
};

export default MovieDetails;