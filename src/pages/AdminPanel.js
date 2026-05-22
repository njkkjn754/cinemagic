import React, { useState, useEffect, useCallback } from 'react';
import { getMovies, addMovie, updateMovie, deleteMovie } from '../utils/movieUtils';
import SessionManagement from '../components/SessionManagement';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeSection, setActiveSection] = useState('movies');
  const [activeMovies, setActiveMovies] = useState([]);
  const [expiredMovies, setExpiredMovies] = useState([]);
  const [editingMovie, setEditingMovie] = useState(null);
  const [movieFormData, setMovieFormData] = useState({
    title: '', description: '', genre: '', duration: '',
    startDate: '', endDate: '', actors: '', imageUrl: ''
  });

  const genres = ['боевик', 'комедия', 'драма', 'ужасы', 'фантастика', 'мелодрама', 'триллер', 'детектив', 'приключения', 'история', 'мультфильм', 'пресс-конференция', 'мероприятие'];

  const formatTime = (minutes) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}ч ${mins}м`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
  };

  const getActorsArray = (actors) => {
    if (Array.isArray(actors)) return actors;
    if (typeof actors === 'string') return actors.split(',').map(a => a.trim());
    return [];
  };

  const loadMovies = useCallback(async () => {
    try {
      const loadedMovies = await getMovies();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const active = [];
      const expired = [];
      loadedMovies.forEach(movie => {
        const movieWithArray = { ...movie, actors: getActorsArray(movie.actors) };
        const endDate = new Date(movie.endDate);
        endDate.setHours(0, 0, 0, 0);
        if (endDate >= today) active.push(movieWithArray);
        else expired.push(movieWithArray);
      });
      setActiveMovies(active);
      setExpiredMovies(expired);
    } catch (error) {
      console.error('Ошибка загрузки фильмов:', error);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  const handleMovieInputChange = (e) => {
    setMovieFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleMovieSubmit = async (e) => {
    e.preventDefault();
    const movieData = {
      ...movieFormData,
      actors: movieFormData.actors.trim(),
      duration: parseInt(movieFormData.duration) || 0
    };
    if (movieFormData.startDate && movieFormData.endDate) {
      const startDateObj = new Date(movieFormData.startDate);
      const endDateObj = new Date(movieFormData.endDate);
      if (endDateObj <= startDateObj) {
        alert('Дата окончания должна быть позже даты начала');
        return;
      }
    }
    try {
      if (editingMovie) {
        await updateMovie(editingMovie.id, movieData);
      } else {
        await addMovie(movieData);
      }
      resetMovieForm();
      loadMovies();
    } catch (error) {
      alert(error.response?.data?.message || 'Ошибка при сохранении фильма');
    }
  };

  const resetMovieForm = () => {
    setMovieFormData({
      title: '', description: '', genre: '', duration: '',
      startDate: '', endDate: '', actors: '', imageUrl: ''
    });
    setEditingMovie(null);
  };

  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    const actorsString = Array.isArray(movie.actors) ? movie.actors.join(', ') : (movie.actors || '');
    setMovieFormData({
      title: movie.title,
      description: movie.description || '',
      genre: movie.genre,
      duration: movie.duration ? movie.duration.toString() : '',
      startDate: movie.startDate || '',
      endDate: movie.endDate || '',
      actors: actorsString,
      imageUrl: movie.imageUrl || ''
    });
  };

  const handleDeleteMovie = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот фильм?')) {
      try {
        await deleteMovie(id);
        loadMovies();
      } catch (error) {
        alert('Ошибка удаления фильма');
      }
    }
  };

  const truncateText = (text, maxLength) => {
    if (!text) return '';
    return text.length <= maxLength ? text : text.substring(0, maxLength) + '...';
  };

  return (
    <div className="admin-panel">
      <h1>Админ панель</h1>
      <div className="admin-navigation">
        <button className={`nav-btn ${activeSection === 'movies' ? 'active' : ''}`} onClick={() => setActiveSection('movies')}>Управление фильмами</button>
        <button className={`nav-btn ${activeSection === 'sessions' ? 'active' : ''}`} onClick={() => setActiveSection('sessions')}>Управление сеансами</button>
      </div>

      {activeSection === 'movies' && (
        <div className="movies-management">
          <h2>Управление фильмами</h2>
          <form onSubmit={handleMovieSubmit} className="movie-form">
            <h3>{editingMovie ? 'Редактировать фильм' : 'Добавить новый фильм'}</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Название фильма:</label>
                <input type="text" name="title" value={movieFormData.title} onChange={handleMovieInputChange} required />
              </div>
              <div className="form-group">
                <label>Жанр:</label>
                <select name="genre" value={movieFormData.genre} onChange={handleMovieInputChange} required>
                  <option value="">Выберите жанр</option>
                  {genres.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Описание:</label>
              <textarea name="description" value={movieFormData.description} onChange={handleMovieInputChange} rows="3" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Продолжительность (мин):</label>
                <input type="number" name="duration" min="15" value={movieFormData.duration} onChange={handleMovieInputChange} required />
              </div>
              <div className="form-group">
                <label>Дата начала показа:</label>
                <input type="date" name="startDate" value={movieFormData.startDate} onChange={handleMovieInputChange} required />
              </div>
              <div className="form-group">
                <label>Дата окончания показа:</label>
                <input type="date" name="endDate" value={movieFormData.endDate} onChange={handleMovieInputChange} required />
              </div>
            </div>
            <div className="form-group">
              <label>Актеры (через запятую):</label>
              <input type="text" name="actors" value={movieFormData.actors} onChange={handleMovieInputChange} placeholder="Александр Петров, Сергей Брунов, ..." required />
            </div>
            <div className="form-group">
              <label>URL изображения:</label>
              <input type="url" name="imageUrl" value={movieFormData.imageUrl} onChange={handleMovieInputChange} placeholder="https://..." required />
            </div>
            <div className="form-buttons">
              <button type="submit" className="btn btn-primary1">{editingMovie ? 'Обновить фильм' : 'Добавить фильм'}</button>
              {editingMovie && <button type="button" className="btn btn-secondary1" onClick={resetMovieForm}>Отменить редактирование</button>}
            </div>
          </form>

          <div className="movies-list">
            <h3>Активные фильмы ({activeMovies.length})</h3>
            {activeMovies.length === 0 ? (
              <div className="no-movies"><p>Нет активных фильмов</p></div>
            ) : (
              <div className="admin-movies-grid">
                {activeMovies.map(movie => (
                  <div key={movie.id} className="admin-movie-card">
                    <div className="admin-movie-image"><img src={movie.imageUrl} alt={movie.title} /></div>
                    <div className="admin-movie-info">
                      <h4 title={movie.title}>{truncateText(movie.title, 35)}</h4>
                      <p><strong>Жанр:</strong> {movie.genre}</p>
                      <p><strong>Продолжительность:</strong> {formatTime(movie.duration)}</p>
                      <p><strong>Показ:</strong> {formatDate(movie.startDate)} - {formatDate(movie.endDate)}</p>
                      <p title={movie.actors.join(', ')}><strong>Актеры:</strong> {truncateText(movie.actors.join(', '), 40)}</p>
                      <div className="admin-movie-actions">
                        <button className="btn btn-edit1" onClick={() => handleEditMovie(movie)}>Редактировать</button>
                        <button className="btn btn-delete1" onClick={() => handleDeleteMovie(movie.id)}>Удалить</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="movies-list">
            <h3>Завершенные фильмы ({expiredMovies.length})</h3>
            {expiredMovies.length === 0 ? (
              <div className="no-movies"><p>Нет завершенных фильмов</p></div>
            ) : (
              <div className="admin-movies-grid">
                {expiredMovies.map(movie => (
                  <div key={movie.id} className="admin-movie-card expired">
                    <div className="admin-movie-image">
                      <img src={movie.imageUrl} alt={movie.title} />
                      <div className="expired-overlay">ЗАВЕРШЕН</div>
                    </div>
                    <div className="admin-movie-info">
                      <h4 title={movie.title}>{truncateText(movie.title, 35)}</h4>
                      <p><strong>Жанр:</strong> {movie.genre}</p>
                      <p><strong>Продолжительность:</strong> {formatTime(movie.duration)}</p>
                      <p><strong>Показ:</strong> {formatDate(movie.startDate)} - {formatDate(movie.endDate)}</p>
                      <p title={movie.actors.join(', ')}><strong>Актеры:</strong> {truncateText(movie.actors.join(', '), 40)}</p>
                      <div className="admin-movie-actions">
                        <button className="btn btn-edit1" onClick={() => handleEditMovie(movie)}>Редактировать</button>
                        <button className="btn btn-delete1" onClick={() => handleDeleteMovie(movie.id)}>Удалить</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {activeSection === 'sessions' && <SessionManagement />}
    </div>
  );
};

export default AdminPanel;