import { create } from 'zustand';

import type { Country, CountriesData } from '../api/location.types';

interface CountryState {
  countries: Country[];

  total: number;
  page: number;
  size: number;
  pages: number;

  selectedCountry: Country | null;

  setCountries: (data: CountriesData) => void;
  setSelectedCountry: (country: Country | null) => void;
  clearCountries: () => void;
}

export const useCountryStore = create<CountryState>((set) => ({
  countries: [],

  total: 0,
  page: 1,
  size: 20,
  pages: 0,

  selectedCountry: null,

  setCountries: (data) =>
    set({
      countries: data.items,
      total: data.total,
      page: data.page,
      size: data.size,
      pages: data.pages,
    }),

  setSelectedCountry: (country) =>
    set({
      selectedCountry: country,
    }),

  clearCountries: () =>
    set({
      countries: [],
      total: 0,
      page: 1,
      size: 300,
      pages: 0,
      selectedCountry: null,
    }),
}));