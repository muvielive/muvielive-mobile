import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';
import type { MovieRental } from '../api/movie.types';
import { useRentalStore } from '../store/rental.store';

export const useRentals = () => {
  const setRentals = useRentalStore(
    (state) => state.setRentals,
  );

  const query = useQuery({
    queryKey: ['rentals'],

    queryFn: () =>
      MovieApi.getRentals(),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setRentals(query.data);
    }
  }, [query.data, setRentals]);

  return {
    rentals: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};

export const useRental = (movieId: string | null) => {
  return useQuery({
    queryKey: ['movie', movieId],

    queryFn: async () => {

      const response = await MovieApi.getRental(movieId!);

      return response;
    },

    enabled: !!movieId,

    select: (response) => response.data.data,
  });
};

export const useConfirmRentals = (movieId: string | null) => {
  return useQuery({
    queryKey: ['rental', movieId],

    queryFn: async () => {
      const response = await MovieApi.confirmRental(movieId!);
      const result = response.data;

      return {
        success: result.success,
        message: result.message,
        data: result.data,
      };
    },

    enabled: !!movieId,

    retry: false,
  });
};

export const useConfirmRental = (movieId: string) => {
  return useMutation({
    mutationFn: async () => {
      const response = await MovieApi.confirmRental(movieId);
      return response.data;
    },
  });
};

export const useRentMovie = (movieId: string | null) => {
  const queryClient = useQueryClient();

  return useMutation<MovieRental, Error, string | void>({
    mutationFn: async (requestedMovieId) => {
      const targetMovieId = requestedMovieId || movieId;
      if (!targetMovieId) {
        throw new Error('A movie ID is required to rent a movie.');
      }

      const response = await MovieApi.rentMovie(targetMovieId);
      return response.data.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['rentals'] }),
        queryClient.invalidateQueries({ queryKey: ['carts'] }),
        queryClient.invalidateQueries({ queryKey: ['wallet'] }),
      ]);
    },
  });
};

export function useExtendMovie(rentalId: string | null) {
  const queryClient = useQueryClient();

  return useMutation<MovieRental, Error, string | void>({
    mutationFn: async (requestedRentalId) => {
      const targetRentalId = requestedRentalId || rentalId;
      if (!targetRentalId) {
        throw new Error('A rental ID is required to extend movie rental.');
      }

      const response = await MovieApi.extendMovie(targetRentalId);
      return response.data.data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['rentals'] }),
        queryClient.invalidateQueries({ queryKey: ['wallet'] }),
      ]);
    },
  });
}