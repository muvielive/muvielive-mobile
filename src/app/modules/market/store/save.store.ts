import { create } from 'zustand';

import type { MarketListingSave } from '../api/market.types';

interface SaveState {
  saves: MarketListingSave[];

  selectedSave: MarketListingSave | null;

  setSaves: (saves: MarketListingSave[]) => void;
  setSelectedSave: (listing: MarketListingSave | null) => void;
  clearSaves: () => void;
}

export const useSaveStore = create<SaveState>((set) => ({
  saves: [],

  selectedSave: null,

  setSaves: (saves) =>
    set({
      saves,
    }),

  setSelectedSave: (listing) =>
    set({
      selectedSave: listing,
    }),

  clearSaves: () =>
    set({
      saves: [],
      selectedSave: null,
    }),
}));