
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';

import type {
  MovieWatchProgress,
  MovieWatchProgressUpdate,
} from '../api/movie.types';

import { useWatchProgressStore } from '../store/watch-progress.store';

interface UseWatchProgressProps {
  movieId?: string;
  episodeId?: string;
  duration?: number;
}

const SAVE_INTERVAL = 15; // seconds

export function useWatchProgress({
  movieId,
  episodeId,
  duration = 0,
}: UseWatchProgressProps) {
  const setProgress = useWatchProgressStore(
    (state) => state.setProgress
  );

  const getProgress = useWatchProgressStore(
    (state) => state.getProgress
  );

  const progressQuery = useQuery({
    queryKey: ['watch-progress', movieId],
    queryFn: async () => {
      const response = await MovieApi.getWatchProgress(movieId!);
      return response.data.data;
    },
    enabled: Boolean(movieId),
  });
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: MovieWatchProgressUpdate) =>
      MovieApi.updateWatchProgress(payload),
  });
  const { mutateAsync } = mutation;

  const latestProgressRef = useRef(0);
  const lastSavedRef = useRef(0);
  const isCompletedRef = useRef(false);
  const hasPlaybackProgressRef = useRef(false);
  const inFlightRef = useRef(false);
  const pendingRef = useRef<MovieWatchProgressUpdate | null>(null);

  const movieIdRef = useRef(movieId);
  const episodeIdRef = useRef(episodeId);
  const durationRef = useRef(duration);

  movieIdRef.current = movieId;
  episodeIdRef.current = episodeId;
  durationRef.current = duration;

  // Hydrate local progress from the API without replacing live playback state.
  useEffect(() => {
    const savedProgress = progressQuery.data;

    if (!savedProgress) return;

    setProgress(savedProgress);

    if (
      !hasPlaybackProgressRef.current &&
      savedProgress.movie_id === movieId &&
      (savedProgress.movie_episode_id ?? undefined) === episodeId
    ) {
      latestProgressRef.current = savedProgress.progress_seconds;
      lastSavedRef.current = savedProgress.progress_seconds;
      isCompletedRef.current = savedProgress.is_completed;
    }
  }, [episodeId, movieId, progressQuery.data, setProgress]);

  // Restore local progress
  const restoreProgress = useCallback(() => {
    if (!movieId) return 0;

    const saved = getProgress(movieId, episodeId);

    if (!saved || saved.is_completed) {
      return 0;
    }

    return saved.progress_seconds;
  }, [movieId, episodeId, getProgress]);

  // Build API payload without null values
  const buildPayload = useCallback(
    (seconds: number): MovieWatchProgressUpdate | null => {
      if (!movieIdRef.current) return null;

      const payload: MovieWatchProgressUpdate = {
        movie_id: movieIdRef.current,
        progress_seconds: Math.max(0, Math.floor(seconds)),
        is_completed: isCompletedRef.current,
      };

      if (episodeIdRef.current) {
        payload.movie_episode_id = episodeIdRef.current;
      }

      return payload;
    },
    []
  );
  
  // Process queued requests sequentially
  const processQueue = useCallback(async () => {
    if (inFlightRef.current) return;

    inFlightRef.current = true;

    try {
      while (pendingRef.current) {
        const payload = pendingRef.current;

        // Remove only the payload currently being sent.
        pendingRef.current = null;

        try {
          const response = await mutateAsync(payload);

          const savedData = response.data.data;

          lastSavedRef.current =
            payload.progress_seconds ?? lastSavedRef.current;

          const savedProgress: MovieWatchProgress = {
            ...savedData,
            movie_id: payload.movie_id,
            movie_episode_id: payload.movie_episode_id,
          };

          setProgress(savedProgress);
          queryClient.setQueryData(
            ['watch-progress', payload.movie_id],
            savedProgress,
          );
        } catch {
          // Retain the latest position for a future retry.
          if (!pendingRef.current) {
            pendingRef.current = payload;
          }

          break;
        }
      }
    } finally {
      inFlightRef.current = false;
    }
  }, [mutateAsync, queryClient, setProgress]);

  // Save latest progress to API
  const saveProgress = useCallback(
    async (force = false) => {
      const currentMovieId = movieIdRef.current;

      if (!currentMovieId) return;

      const seconds = Math.floor(latestProgressRef.current);

      if (!force && seconds - lastSavedRef.current < SAVE_INTERVAL) {
        return;
      }

      const payload = buildPayload(seconds);

      if (!payload) return;

      pendingRef.current = payload;

      await processQueue();
    },
    [buildPayload, processQueue]
  );

  // Called by react-native-video onProgress
  const updateProgress = useCallback(
    (seconds: number) => {
      if (!movieIdRef.current || !Number.isFinite(seconds)) return;

      const currentSeconds = Math.max(0, Math.floor(seconds));

      hasPlaybackProgressRef.current = true;
      latestProgressRef.current = currentSeconds;

      const currentDuration = durationRef.current;

      const completed =
        currentDuration > 0 &&
        currentSeconds >= Math.floor(currentDuration) - 2;

      if (completed && !isCompletedRef.current) {
        isCompletedRef.current = true;
      }

      // Update local store immediately.
      const localData: MovieWatchProgress = {
        movie_id: movieIdRef.current,
        progress_seconds: currentSeconds,
        is_completed: isCompletedRef.current,
      };

      if (episodeIdRef.current) {
        localData.movie_episode_id = episodeIdRef.current;
      }

      setProgress(localData);

      // Automatically save every 15 seconds.
      void saveProgress();
    },
    [saveProgress, setProgress]
  );

  // Save when paused or completed
  const onPlaybackPause = useCallback(() => {
    void saveProgress(true);
  }, [saveProgress]);

  // Restore progress
  useEffect(() => {
    const savedSeconds = restoreProgress();

    latestProgressRef.current = savedSeconds;

    lastSavedRef.current = savedSeconds;

    isCompletedRef.current = false;
    hasPlaybackProgressRef.current = false;
  }, [restoreProgress]);

  // Save when app goes into background
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextState) => {
        if (
          nextState === 'background' ||
          nextState === 'inactive'
        ) {
          void saveProgress(true);
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [saveProgress]);

  // Save when leaving the stream screen
  useEffect(() => {
    return () => {
      const payload = buildPayload(
        latestProgressRef.current
      );

      if (!payload) return;

      pendingRef.current = payload;

      // Best-effort final save.
      void processQueue();
    };
  }, [buildPayload, processQueue]);

  return {
    updateProgress,
    saveProgress,
    restoreProgress,
    onPlaybackPause,
    isSaving: mutation.isPending,
    error: mutation.error,
    progressError: progressQuery.error,
  };
}
