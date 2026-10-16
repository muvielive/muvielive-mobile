import { useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';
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
  return useMutation({
    mutationFn: async () => {
      if (!movieId) {
        throw new Error('A movie ID is required to add a cart.');
      }

      const response = await MovieApi.addCart(movieId);
      return response.data.data;
    },
  });
};

export function useDeleteCart(movieId: string | null) {
  return useMutation({
    mutationFn: async () => {
      if (!movieId) {
        throw new Error('A movie ID is required to remove a cart.');
      }

      const response = await MovieApi.removeCart(movieId);
      return response.data.data;
    },
  });
}