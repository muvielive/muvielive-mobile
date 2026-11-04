import { create } from 'zustand';

import type { Language, LanguagesData } from '../api/location.types';

interface LanguageState {
  languages: Language[];

  selectedLanguage: Language | null;

  setLanguages: (data: LanguagesData) => void;
  setSelectedLanguage: (language: Language | null) => void;
  clearLanguages: () => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  languages: [],

  selectedLanguage: null,

  setLanguages: (data) =>
    set({
      languages: data.data ?? [],
    }),

  setSelectedLanguage: (state) =>
    set({
      selectedLanguage: state,
    }),

  clearLanguages: () =>
    set({
      languages: [],
      selectedLanguage: null,
    }),
}));