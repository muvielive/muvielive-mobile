import { create } from 'zustand';

import type { City, CitiesData } from '../api/location.types';

interface CityState {
  cities: City[];

  total: number;
  page: number;
  size: number;
  pages: number;

  selectedCity: City | null;

  setCities: (data: CitiesData) => void;
  setSelectedCity: (city: City | null) => void;
  clearCities: () => void;
}

export const useCityStore = create<CityState>((set) => ({
  cities: [],

  total: 0,
  page: 1,
  size: 20,
  pages: 0,

  selectedCity: null,

  setCities: (data) =>
    set({
      cities: data.items,
      total: data.total,
      page: data.page,
      size: data.size,
      pages: data.pages,
    }),

  setSelectedCity: (city) =>
    set({
      selectedCity: city,
    }),

  clearCities: () =>
    set({
      cities: [],
      total: 0,
      page: 1,
      size: 300,
      pages: 0,
      selectedCity: null,
    }),
}));