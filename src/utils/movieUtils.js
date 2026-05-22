import api from './api';

export const getMovies = async () => {
  const response = await api.get('/movies');
  return response.data;
};

export const getActiveMovies = async () => {
  const response = await api.get('/movies/active');
  return response.data;
};

export const getMoviesByGenre = async (genre) => {
  const movies = await getActiveMovies();
  if (genre === 'all' || !genre) return movies;
  return movies.filter(movie => movie.genre === genre);
};

export const getUniqueGenres = async () => {
  const movies = await getActiveMovies();
  const genres = [...new Set(movies.map(movie => movie.genre))];
  return genres.sort();
};

export const getMovieById = async (id) => {
  const response = await api.get(`/movies/${id}`);
  return response.data;
};

export const addMovie = async (movieData) => {
  const response = await api.post('/movies', movieData);
  return response.data;
};

export const updateMovie = async (id, movieData) => {
  const response = await api.put(`/movies/${id}`, movieData);
  return response.data;
};

export const deleteMovie = async (id) => {
  await api.delete(`/movies/${id}`);
};