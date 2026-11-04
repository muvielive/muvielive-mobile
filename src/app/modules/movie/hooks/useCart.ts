import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';
import type { MovieCart } from '../api/movie.types';
import { useCartStore } from '../store/cart.store';

export const useCarts = () => {
  const setCarts = useCartStore(
    (state) => state.setCarts,
  );

  const query = useQuery({
    queryKey: ['carts'],

    queryFn: () =>
      MovieApi.getCarts(),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setCarts(query.data);
    }
  }, [query.data, setCarts]);

  return {
    carts: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};

export const useCart = (movieId: string | null) => {
  return useQuery({
    queryKey: ['movie', movieId],

    queryFn: async () => {

      const response = await MovieApi.getCart(movieId!);

      return response;
    },

    enabled: !!movieId,

    select: (response) => response.data.data,
  });
};

export const useAddCart = (movieId: string | null) => {
  const queryClient = useQueryClient();

  return useMutation<MovieCart, Error, string | void>({
    mutationFn: async (requestedMovieId) => {
      const targetMovieId = requestedMovieId || movieId;
      if (!targetMovieId) {
        throw new Error('A movie ID is required to add a cart.');
      }

      const response = await MovieApi.addCart(targetMovieId);
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['carts'] });
    },
  });
};

export function useDeleteCart(movieId: string | null) {
  const queryClient = useQueryClient();

  return useMutation<MovieCart, Error, string | void>({
    mutationFn: async (requestedMovieId) => {
      const targetMovieId = requestedMovieId || movieId;
      if (!targetMovieId) {
        throw new Error('A movie ID is required to remove a cart.');
      }

      const response = await MovieApi.removeCart(targetMovieId);
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['carts'] });
    },
  });
}