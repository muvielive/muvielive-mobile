import { create } from 'zustand';

import type { MovieRental } from '../api/movie.types';

interface RentalState {
  rentals: MovieRental[];

  selectedRental: MovieRental | null;

  setRentals: (rentals: MovieRental[]) => void;
  setSelectedRental: (movie: MovieRental | null) => void;
  clearRentals: () => void;
}

export const useRentalStore = create<RentalState>((set) => ({
  rentals: [],

  selectedRental: null,

  setRentals: (rentals) =>
    set({
      rentals,
    }),

  setSelectedRental: (movie) =>
    set({
      selectedRental: movie,
    }),

  clearRentals: () =>
    set({
      rentals: [],
      selectedRental: null,
    }),
}));