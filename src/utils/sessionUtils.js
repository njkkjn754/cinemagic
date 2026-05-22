import api from './api';

export const getSessions = async () => {
  const response = await api.get('/sessions');
  return response.data.map(session => ({
    ...session,
    startDateTime: session.startTime,
    endDateTime: session.endTime,
    hall: session.hallId,
    ticketPrices: session.ticketPrices.reduce((acc, tp) => {
      acc[tp.seatType] = tp.price;
      return acc;
    }, {})
  }));
};

export const getSessionsByMovie = async (movieId) => {
  const response = await api.get(`/sessions/movie/${movieId}`);
  return response.data.map(session => ({
    ...session,
    startDateTime: session.startTime,
    endDateTime: session.endTime,
    hall: session.hallId,
    ticketPrices: session.ticketPrices.reduce((acc, tp) => {
      acc[tp.seatType] = tp.price;
      return acc;
    }, {})
  }));
};

export const addSession = async (sessionData) => {
  const payload = {
    movieId: sessionData.movieId,
    hallId: sessionData.hall,
    startTime: sessionData.startDateTime,
    ticketPrices: sessionData.ticketPrices
  };
  const response = await api.post('/sessions', payload);
  return response.data;
};

export const updateSession = async (id, sessionData) => {
  const payload = {
    movieId: sessionData.movieId,
    hallId: sessionData.hall,
    startTime: sessionData.startDateTime,
    ticketPrices: sessionData.ticketPrices
  };
  const response = await api.put(`/sessions/${id}`, payload);
  return response.data;
};

export const deleteSession = async (id) => {
  await api.delete(`/sessions/${id}`);
};

export const checkSessionConflict = async (sessionData, editingSessionId = null) => {
  return false;
};

export const getTicketTypesForHall = (hall) => {
  const ticketTypes = {
    small: [
      { type: 'standard', name: 'Стандартный', price: 12 },
      { type: 'premium', name: 'Премиум', price: 15 }
    ],
    large: [
      { type: 'standard', name: 'Стандартный', price: 12 },
      { type: 'premium', name: 'Премиум', price: 15 },
      { type: 'luxury', name: 'Люкс', price: 20 }
    ],
    vip: [
      { type: 'vip', name: 'VIP', price: 30 }
    ]
  };
  return ticketTypes[hall] || [];
};

export const getHallInfo = (hallId) => {
  const halls = {
    small: { name: 'Малый зал', capacity: 50 },
    large: { name: 'Большой зал', capacity: 88 },
    vip: { name: 'VIP зал', capacity: 20 }
  };
  return halls[hallId] || { name: 'Неизвестный зал', capacity: 0 };
};