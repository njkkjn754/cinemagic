import React, { useState, useEffect, useCallback } from 'react';
import MovieCard from '../components/MovieCard';
import { getMoviesByGenre, getUniqueGenres } from '../utils/movieUtils';
import './Home.css';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('all');

  const loadData = useCallback(async () => {
    try {
      const filtered = await getMoviesByGenre(selectedGenre);
      setMovies(filtered);
      const unique = await getUniqueGenres();
      setGenres(unique);
    } catch (error) {
      console.error(error);
    }
  }, [selectedGenre]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenreChange = (genre) => {
    setSelectedGenre(genre);
  };

  return (
    <div className="home">
      <div className="hero-section">
        <h1>Добро пожаловать в CineMagic</h1>
        <p>Бронируйте билеты онлайн на лучшие фильмы</p>
      </div>
      <div className="movies-section">
        <div className="section-header">
          <h2>Сейчас в прокате</h2>
          <div className="genre-filter">
            <button className={`genre-btn ${selectedGenre === 'all' ? 'active' : ''}`} onClick={() => handleGenreChange('all')}>Все</button>
            {genres.map(genre => (
              <button key={genre} className={`genre-btn ${selectedGenre === genre ? 'active' : ''}`} onClick={() => handleGenreChange(genre)}>{genre}</button>
            ))}
          </div>
        </div>
        {movies.length === 0 ? (
          <div className="no-movies">
            <p>{selectedGenre === 'all' ? 'Фильмов пока нет.' : `Нет фильмов в жанре "${selectedGenre}"`}</p>
          </div>
        ) : (
          <div className="movies-grid">
            {movies.map(movie => <MovieCard key={movie.id} movie={movie} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;