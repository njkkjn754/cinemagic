import React, { useState, useEffect } from 'react';
import { getMovies } from '../utils/movieUtils';
import { getSessions, addSession, updateSession, deleteSession, getTicketTypesForHall, getHallInfo } from '../utils/sessionUtils';
import './SessionManagement.css';

const SessionManagement = () => {
  const [activeSessions, setActiveSessions] = useState([]);
  const [expiredSessions, setExpiredSessions] = useState([]);
  const [movies, setMovies] = useState([]);
  const [editingSession, setEditingSession] = useState(null);
  const [formData, setFormData] = useState({
    movieId: '',
    hall: '',
    startDateTime: '',
    ticketPrices: {}
  });

  const halls = [
    { id: 'small', name: 'Малый зал (50 мест)' },
    { id: 'large', name: 'Большой зал (88 мест)' },
    { id: 'vip', name: 'VIP зал (20 мест)' }
  ];

  const formatTime = (minutes) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}ч ${mins}м`;
  };

  const loadSessions = async () => {
    try {
      const loadedSessions = await getSessions();
      const now = new Date();
      const active = [];
      const expired = [];
      loadedSessions.forEach(session => {
        const sessionEnd = new Date(session.endDateTime);
        if (sessionEnd > now) active.push(session);
        else expired.push(session);
      });
      setActiveSessions(active);
      setExpiredSessions(expired);
    } catch (error) {
      console.error('Ошибка загрузки сеансов:', error);
    }
  };

  const loadMovies = async () => {
    try {
      const loadedMovies = await getMovies();
      setMovies(loadedMovies);
    } catch (error) {
      console.error('Ошибка загрузки фильмов:', error);
    }
  };

  useEffect(() => {
    loadSessions();
    loadMovies();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'hall' && value) {
      const ticketTypes = getTicketTypesForHall(value);
      const initialPrices = {};
      ticketTypes.forEach(ticket => {
        initialPrices[ticket.type] = formData.ticketPrices[ticket.type] || ticket.price;
      });
      setFormData(prev => ({ ...prev, ticketPrices: initialPrices }));
    }
  };

  const calculateEndTime = (startDateTime, movieId) => {
    if (!startDateTime || !movieId) return null;
    const selectedMovie = movies.find(m => m.id === parseInt(movieId));
    if (!selectedMovie || !selectedMovie.duration) return null;
    const startTime = new Date(startDateTime);
    const endTime = new Date(startTime.getTime() + selectedMovie.duration * 60000);
    const year = endTime.getFullYear();
    const month = String(endTime.getMonth() + 1).padStart(2, '0');
    const day = String(endTime.getDate()).padStart(2, '0');
    const hours = String(endTime.getHours()).padStart(2, '0');
    const minutes = String(endTime.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleTicketPriceChange = (ticketType, price) => {
    setFormData(prev => ({
      ...prev,
      ticketPrices: { ...prev.ticketPrices, [ticketType]: parseFloat(price) || 0 }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endDateTime = calculateEndTime(formData.startDateTime, formData.movieId);
    const sessionData = {
      movieId: parseInt(formData.movieId),
      hall: formData.hall,
      startDateTime: formData.startDateTime,
      endDateTime: endDateTime,
      ticketPrices: formData.ticketPrices
    };
    try {
      if (editingSession) {
        await updateSession(editingSession.id, sessionData);
      } else {
        await addSession(sessionData);
      }
      resetForm();
      loadSessions();
    } catch (error) {
      alert(error.response?.data?.message || 'Ошибка при сохранении сеанса');
    }
  };

  const resetForm = () => {
    setFormData({ movieId: '', hall: '', startDateTime: '', ticketPrices: {} });
    setEditingSession(null);
  };

  const handleEdit = (session) => {
    setEditingSession(session);
    setFormData({
      movieId: session.movieId.toString(),
      hall: session.hall,
      startDateTime: session.startDateTime,
      ticketPrices: session.ticketPrices
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить этот сеанс?')) {
      try {
        await deleteSession(id);
        loadSessions();
      } catch (error) {
        alert('Ошибка удаления');
      }
    }
  };

  const getMovieTitle = (movieId) => {
    const movie = movies.find(m => m.id === parseInt(movieId));
    return movie?.title || 'Неизвестно';
  };

  const getMovieDuration = (movieId) => {
    const movie = movies.find(m => m.id === parseInt(movieId));
    return movie?.duration;
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('ru-RU', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getTicketTypesForCurrentHall = () => {
    if (!formData.hall) return [];
    return getTicketTypesForHall(formData.hall);
  };

  const getCalculatedEndTime = () => calculateEndTime(formData.startDateTime, formData.movieId);

  return (
    <div className="session-management">
      <h2>Управление сеансами</h2>
      <form onSubmit={handleSubmit} className="session-form">
        <h3>{editingSession ? 'Редактировать сеанс' : 'Добавить новый сеанс'}</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Фильм:</label>
            <select name="movieId" value={formData.movieId} onChange={handleInputChange} required>
              <option value="">Выберите фильм</option>
              {movies.map(movie => (
                <option key={movie.id} value={movie.id}>
                  {movie.title} {movie.duration && `(${formatTime(movie.duration)})`}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Зал:</label>
            <select name="hall" value={formData.hall} onChange={handleInputChange} required>
              <option value="">Выберите зал</option>
              {halls.map(hall => <option key={hall.id} value={hall.id}>{hall.name}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Дата и время начала:</label>
            <input type="datetime-local" name="startDateTime" value={formData.startDateTime} onChange={handleInputChange} required />
          </div>
          <div className="form-group">
            <label>Время окончания:</label>
            <div className="calculated-end-time">
              {getCalculatedEndTime() ? formatDateTime(getCalculatedEndTime()) : '—'}
            </div>
          </div>
        </div>
        {formData.hall && (
          <div className="ticket-prices-section">
            <h4>Цены на билеты для {getHallInfo(formData.hall).name}:</h4>
            <div className="ticket-prices">
              {getTicketTypesForCurrentHall().map(ticketType => (
                <div key={ticketType.type} className="ticket-price-input">
                  <label>{ticketType.name}:</label>
                  <input
                    type="number"
                    step="0.5"
                    onChange={(e) => handleTicketPriceChange(ticketType.type, e.target.value)}
                    required
                    className="price-input"
                    placeholder={`${ticketType.price}`}
                    value={formData.ticketPrices[ticketType.type] || ''}
                  />
                  <span className="currency">byn.</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="form-buttons">
          <button type="submit" className="btn btn-primary1">{editingSession ? 'Обновить сеанс' : 'Добавить сеанс'}</button>
          {editingSession && <button type="button" className="btn btn-secondary1" onClick={resetForm}>Отменить редактирование</button>}
        </div>
      </form>

      <div className="sessions-list">
        <h3 className="active-sessions-title">Активные сеансы ({activeSessions.length})</h3>
        {activeSessions.length === 0 ? (
          <div className="no-sessions"><p>Нет активных сеансов</p></div>
        ) : (
          <div className="sessions-grid">
            {activeSessions.map(session => {
              const hallInfo = getHallInfo(session.hall);
              const movieDuration = getMovieDuration(session.movieId);
              return (
                <div key={session.id} className="session-card">
                  <div className="session-header"><h4>{getMovieTitle(session.movieId)}</h4></div>
                  <div className="session-details">
                    <div className="detail-row"><span className="detail-label">Зал:</span><span className="detail-value">{hallInfo.name}</span></div>
                    <div className="detail-row"><span className="detail-label">Начало:</span><span className="detail-value">{formatDateTime(session.startDateTime)}</span></div>
                    <div className="detail-row"><span className="detail-label">Окончание:</span><span className="detail-value">{formatDateTime(session.endDateTime)}</span></div>
                    <div className="detail-row"><span className="detail-label">Продолжительность:</span><span className="detail-value">{formatTime(movieDuration)}</span></div>
                    <div className="detail-row"><span className="detail-label">Вместимость:</span><span className="detail-value">{hallInfo.capacity} мест</span></div>
                    <div className="ticket-prices-list">
                      <div className="detail-row">
                        <span className="detail-label">Цены билетов:</span>
                        <div className="detail-value">
                          {Object.entries(session.ticketPrices).map(([type, price]) => {
                            const ticketType = getTicketTypesForHall(session.hall).find(t => t.type === type);
                            return <span key={type} className="ticket-price">{ticketType?.name}: {price} byn.</span>;
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="session-actions">
                    <button className="btn btn-edit1" onClick={() => handleEdit(session)}>Редактировать</button>
                    <button className="btn btn-delete1" onClick={() => handleDelete(session.id)}>Удалить</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="sessions-list">
        <h3 className="expired-sessions-title">Завершенные сеансы ({expiredSessions.length})</h3>
        {expiredSessions.length === 0 ? (
          <div className="no-sessions"><p>Нет завершенных сеансов</p></div>
        ) : (
          <div className="sessions-grid">
            {expiredSessions.map(session => {
              const hallInfo = getHallInfo(session.hall);
              const movieDuration = getMovieDuration(session.movieId);
              return (
                <div key={session.id} className="session-card expired">
                  <div className="session-header"><h4>{getMovieTitle(session.movieId)}</h4></div>
                  <div className="session-details">
                    <div className="detail-row"><span className="detail-label">Зал:</span><span className="detail-value">{hallInfo.name}</span></div>
                    <div className="detail-row"><span className="detail-label">Начало:</span><span className="detail-value">{formatDateTime(session.startDateTime)}</span></div>
                    <div className="detail-row"><span className="detail-label">Окончание:</span><span className="detail-value">{formatDateTime(session.endDateTime)}</span></div>
                    <div className="detail-row"><span className="detail-label">Продолжительность:</span><span className="detail-value">{formatTime(movieDuration)}</span></div>
                    <div className="detail-row"><span className="detail-label">Вместимость:</span><span className="detail-value">{hallInfo.capacity} мест</span></div>
                    <div className="ticket-prices-list">
                      <div className="detail-row">
                        <span className="detail-label">Цены билетов:</span>
                        <div className="detail-value">
                          {Object.entries(session.ticketPrices).map(([type, price]) => {
                            const ticketType = getTicketTypesForHall(session.hall).find(t => t.type === type);
                            return <span key={type} className="ticket-price">{ticketType?.name}: {price} byn.</span>;
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="session-actions">
                    <button className="btn btn-edit1" onClick={() => handleEdit(session)}>Редактировать</button>
                    <button className="btn btn-delete1" onClick={() => handleDelete(session.id)}>Удалить</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionManagement;