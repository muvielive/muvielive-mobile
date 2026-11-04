import { create } from 'zustand';

import type { State, StatesData } from '../api/location.types';

interface StateState {
  states: State[];

  selectedState: State | null;

  setStates: (data: StatesData) => void;
  setSelectedState: (state: State | null) => void;
  clearStates: () => void;
}

export const useStateStore = create<StateState>((set) => ({
  states: [],

  selectedState: null,

  setStates: (data) =>
    set({
      states: data.data ?? [],
    }),

  setSelectedState: (state) =>
    set({
      selectedState: state,
    }),

  clearStates: () =>
    set({
      states: [],
      selectedState: null,
    }),
}));