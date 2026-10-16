import { create } from 'zustand';

import type { MovieFavorite } from '../api/movie.types';

interface FavoriteState {
  favorites: MovieFavorite[];

  selectedFavorite: MovieFavorite | null;

  setFavorites: (favorites: MovieFavorite[]) => void;
  setSelectedFavorite: (movie: MovieFavorite | null) => void;
  clearFavorites: () => void;
}

export const useFavoriteStore = create<FavoriteState>((set) => ({
  favorites: [],

  selectedFavorite: null,

  setFavorites: (favorites) =>
    set({
      favorites,
    }),

  setSelectedFavorite: (movie) =>
    set({
      selectedFavorite: movie,
    }),

  clearFavorites: () =>
    set({
      favorites: [],
      selectedFavorite: null,
    }),
}));