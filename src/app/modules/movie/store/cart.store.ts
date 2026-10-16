import { create } from 'zustand';

import type { MovieCart } from '../api/movie.types';

interface CartState {
  carts: MovieCart[];

  selectedCart: MovieCart | null;

  setCarts: (carts: MovieCart[]) => void;
  setSelectedCart: (movie: MovieCart | null) => void;
  clearCarts: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  carts: [],

  selectedCart: null,

  setCarts: (carts) =>
    set({
      carts,
    }),

  setSelectedCart: (movie) =>
    set({
      selectedCart: movie,
    }),

  clearCarts: () =>
    set({
      carts: [],
      selectedCart: null,
    }),
}));