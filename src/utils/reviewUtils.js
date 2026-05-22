import api from './api';

export const getReviewsForMovie = async (movieId) => {
  const response = await api.get(`/reviews/movie/${movieId}`);
  return response.data.map(review => ({
    id: review.id,
    userId: review.userId,
    userName: review.user.name,
    rating: review.rating,
    text: review.comment,
    createdAt: review.createdAt,
    movieId: review.movieId
  }));
};

export const addReview = async (reviewData) => {
  const payload = {
    movieId: reviewData.movieId,
    rating: reviewData.rating,
    comment: reviewData.text
  };
  const response = await api.post('/reviews', payload);
  return response.data;
};

export const deleteReview = async (reviewId, currentUserId, isAdmin) => {
  await api.delete(`/reviews/${reviewId}`);
  return true;
};

export const calculateAverageRating = async (movieId) => {
  const reviews = await getReviewsForMovie(movieId);
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
};

export const hasUserReviewedMovie = async (userId, movieId) => {
  const reviews = await getReviewsForMovie(movieId);
  return reviews.some(review => review.userId === userId);
};