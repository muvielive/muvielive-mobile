
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { MovieWatchProgress } from '../api/movie.types';

interface WatchProgressState {
  progress: Record<string, MovieWatchProgress>;

  setProgress: (data: MovieWatchProgress) => void;

  getProgress: (
    movieId: string,
    episodeId?: string
  ) => MovieWatchProgress | undefined;

  clearProgress: (
    movieId: string,
    episodeId?: string
  ) => void;
}

export const getWatchProgressKey = (
  movieId: string,
  episodeId?: string
) => `${movieId}:${episodeId ?? 'movie'}`;

export const useWatchProgressStore = create<WatchProgressState>()(
  persist(
    (set, get) => ({
      progress: {},

      setProgress: (data) => {
        const key = getWatchProgressKey(
          data.movie_id,
          data.movie_episode_id ?? undefined
        );

        set((state) => ({
          progress: {
            ...state.progress,
            [key]: data,
          },
        }));
      },

      getProgress: (movieId, episodeId) => {
        const key = getWatchProgressKey(movieId, episodeId);

        return get().progress[key];
      },

      clearProgress: (movieId, episodeId) => {
        const key = getWatchProgressKey(movieId, episodeId);

        set((state) => {
          const updated = { ...state.progress };

          delete updated[key];

          return { progress: updated };
        });
      },
    }),
    {
      name: 'movie-watch-progress',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
