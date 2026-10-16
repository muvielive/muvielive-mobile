import { useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';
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

export const useRentMovie = (movieId: string | null) => {
  return useMutation({
    mutationFn: async () => {
      if (!movieId) {
        throw new Error('A movie ID is required to add a favorite.');
      }

      const response = await MovieApi.rentMovie(movieId);
      return response.data.data;
    },
  });
};

export function useExtendMovie(rentalId: string | null) {
  return useMutation({
    mutationFn: async () => {
      if (!rentalId) {
        throw new Error('A rental ID is required to extend movie rental.');
      }

      const response = await MovieApi.extendMovie(rentalId);
      return response.data.data;
    },
  });
}