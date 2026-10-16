import { create } from 'zustand';

import type { Movie, MoviesData } from '../api/movie.types';

interface MovieState {
  movies: Movie[];

  total: number;
  page: number;
  size: number;
  pages: number;

  selectedMovie: Movie | null;

  setMovies: (data: MoviesData) => void;
  setSelectedMovie: (movie: Movie | null) => void;
  clearMovies: () => void;
}

export const useMovieStore = create<MovieState>((set) => ({
  movies: [],

  total: 0,
  page: 1,
  size: 20,
  pages: 0,

  selectedMovie: null,

  setMovies: (data) =>
    set({
      movies: data.items,
      total: data.total,
      page: data.page,
      size: data.size,
      pages: data.pages,
    }),

  setSelectedMovie: (movie) =>
    set({
      selectedMovie: movie,
    }),

  clearMovies: () =>
    set({
      movies: [],
      total: 0,
      page: 1,
      size: 20,
      pages: 0,
      selectedMovie: null,
    }),
}));