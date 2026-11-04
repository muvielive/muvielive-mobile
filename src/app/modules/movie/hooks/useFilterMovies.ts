import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';
import { useMovieFilterStore } from '../store/filter.store';

export const useFilterMovies = (
  identifier: string,
  size = 20,
) => {
  const setMovies = useMovieFilterStore(
    (state) => state.setMovies,
  );

  const query = useQuery({
    queryKey: ['movies', identifier, size],

    queryFn: () =>
      MovieApi.filter(identifier, size),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setMovies(query.data);
    }
  }, [query.data, setMovies]);

  return {
    movies: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    size: query.data?.size ?? size,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};