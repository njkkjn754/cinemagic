import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { calculateAverageRating } from '../utils/reviewUtils';
import './MovieCard.css';

const MovieCard = ({ movie }) => {
  const [averageRating, setAverageRating] = useState(0);

  useEffect(() => {
    calculateAverageRating(movie.id).then(setAverageRating);
  }, [movie.id]);

  const formatTime = (minutes) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}ч ${mins}м`;
  };

  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'long' };
    return new Date(dateString).toLocaleDateString('ru-RU', options);
  };

  const minimizeText = (text, maxLength) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const actorsString = Array.isArray(movie.actors) ? movie.actors.join(', ') : (movie.actors || '');

  return (
    <div className="movie-card">
      <Link to={`/movie/${movie.id}`} className="movie-link">
        <div className="movie-image-container">
          <img src={movie.imageUrl} alt={movie.title} className="movie-image" />
          <div className="movie-rating">{averageRating}/10</div>
        </div>
      </Link>
      <div className="movie-content">
        <Link to={`/movie/${movie.id}`} className="movie-link">
          <h3 className="movie-title" title={movie.title}>{minimizeText(movie.title, 30)}</h3>
        </Link>
        <div className="movie-meta">
          <div className="movie-genre">{movie.genre}</div>
          {movie.duration && <div className="movie-duration">{formatTime(movie.duration)}</div>}
        </div>
        <p className="movie-description" title={movie.description}>{minimizeText(movie.description, 120)}</p>
        <div className="movie-details1">
          <div className="detail-row1">
            <span className="detail-label1">Показ:</span>
            <span className="detail-value1">{formatDate(movie.startDate)} - {formatDate(movie.endDate)}</span>
          </div>
          <div className="detail-row1">
            <span className="detail-label1">В ролях:</span>
            <span className="detail-value1" title={actorsString}>
              {minimizeText(actorsString, 60)}
            </span>
          </div>
        </div>
        <Link to={`/movie/${movie.id}`} className="btn btn-primary1 book-btn">Подробнее</Link>
      </div>
    </div>
  );
};

export default MovieCard;