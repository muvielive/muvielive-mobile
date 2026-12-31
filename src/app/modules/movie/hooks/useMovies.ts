import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { MovieApi } from '../api/movie.api';
import { useMovieStore } from '../store/movie.store';

export const useMovies = (
  page = 1,
  size = 20,
  search?: string | undefined
) => {
  const setMovies = useMovieStore(
    (state) => state.setMovies,
  );

  const query = useQuery({
    queryKey: ['movies', page, size, search],

    queryFn: () =>
      MovieApi.list(page, size, search),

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
    page: query.data?.page ?? page,
    size: query.data?.size ?? size,
    pages: query.data?.pages ?? 0,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isRefetching: query.isRefetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};