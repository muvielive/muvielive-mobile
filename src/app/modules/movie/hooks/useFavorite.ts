import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';
import type { MovieFavorite } from '../api/movie.types';
import { useFavoriteStore } from '../store/favorite.store';

export const useFavorites = () => {
  const setFavorites = useFavoriteStore(
    (state) => state.setFavorites,
  );

  const query = useQuery({
    queryKey: ['favorites'],

    queryFn: () =>
      MovieApi.getFavorites(),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setFavorites(query.data);
    }
  }, [query.data, setFavorites]);

  return {
    favorites: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};

export const useFavorite = (movieId: string | null) => {
  return useQuery({
    queryKey: ['movie', movieId],

    queryFn: async () => {

      const response = await MovieApi.getFavorite(movieId!);

      return response;
    },

    enabled: !!movieId,

    select: (response) => response.data.data,
  });
};

export const useAddFavorite = (movieId: string | null) => {
  const queryClient = useQueryClient();

  return useMutation<MovieFavorite, Error, string | void>({
    mutationFn: async (requestedMovieId) => {
      const targetMovieId = requestedMovieId || movieId;
      if (!targetMovieId) {
        throw new Error('A movie ID is required to add a favorite.');
      }

      const response = await MovieApi.addFavorite(targetMovieId);
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
};

export function useDeleteFavorite(movieId: string | null) {
  const queryClient = useQueryClient();

  return useMutation<MovieFavorite, Error, string | void>({
    mutationFn: async (requestedMovieId) => {
      const targetMovieId = requestedMovieId || movieId;
      if (!targetMovieId) {
        throw new Error('A movie ID is required to remove a favorite.');
      }

      const response = await MovieApi.removeFavorite(targetMovieId);
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
}