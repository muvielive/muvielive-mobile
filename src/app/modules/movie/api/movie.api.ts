import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';

import type {
  MoviesResponse,
  MovieResponse,
  MovieVideoResponse,
  MovieRentalsResponse,
  MovieFavoritesResponse,
  MovieFavoriteResponse,
  MovieCartResponse,
  MovieCartsResponse,
} from './movie.types';

export const MovieApi = {
  list: (page = 1, size = 20) =>
    apiClient.get<MoviesResponse>(ENDPOINTS.MOVIES.LIST, {
      params: {
        page,
        size,
      },
    }),

  get: (movieId: string) =>
    apiClient.get<MovieResponse>(
      ENDPOINTS.MOVIES.DETAILS(movieId),
    ),

  loadVideo: (movieId: string, videoName: string) =>
    apiClient.get<MovieVideoResponse>(
      ENDPOINTS.MOVIES.VIDEO(movieId, videoName),
    ),

  loadStream: (movieId: string, resolution: string) =>
    apiClient.get<MovieVideoResponse>(
      ENDPOINTS.MOVIES.STREAM(movieId),
    ),

  getRentals: () =>
    apiClient.get<MovieRentalsResponse>(ENDPOINTS.MOVIES.RENTALS),

  getRental: (rentalId: string) =>
    apiClient.get<MovieResponse>(
      ENDPOINTS.MOVIES.RENTAL(rentalId),
    ),

  rentMovie: (movieId: string) =>
    apiClient.post<MovieFavoriteResponse>(
      ENDPOINTS.MOVIES.RENT_MOVIE(movieId),
    ),

  extendMovie: (rentalId: string) =>
    apiClient.post<MovieFavoriteResponse>(
      ENDPOINTS.MOVIES.EXTEND_MOVIE_RENTAL(rentalId),
    ),

  getFavorites: () =>
    apiClient.get<MovieFavoritesResponse>(ENDPOINTS.MOVIES.FAVORITES),

  getFavorite: (favoriteId: string) =>
    apiClient.get<MovieResponse>(
      ENDPOINTS.MOVIES.FAVORITE(favoriteId),
    ),

  addFavorite: (movieId: string) =>
    apiClient.post<MovieFavoriteResponse>(
      ENDPOINTS.MOVIES.ADD_FAVORITE(movieId),
    ),

  removeFavorite: (movieId: string) =>
    apiClient.delete<MovieFavoriteResponse>(
      ENDPOINTS.MOVIES.REMOVE_FAVORITE(movieId),
    ),

  getCarts: () =>
    apiClient.get<MovieCartsResponse>(ENDPOINTS.MOVIES.CARTS),

  getCart: (cartId: string) =>
    apiClient.get<MovieCartResponse>(
      ENDPOINTS.MOVIES.FAVORITE(cartId),
    ),

  addCart: (movieId: string) =>
    apiClient.post<MovieCartResponse>(
      ENDPOINTS.MOVIES.ADD_CART(movieId),
    ),

  removeCart: (movieId: string) =>
    apiClient.delete<MovieCartResponse>(
      ENDPOINTS.MOVIES.REMOVE_CART(movieId),
    ),
};