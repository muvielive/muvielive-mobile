import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { LocationApi } from '../api/location.api';
import { useCityStore } from '../store/city.store';

export const useCities = (
  countryId: string,
  page = 1,
  size = 500,
) => {
  const setCities = useCityStore(
    (state) => state.setCities,
  );

  const query = useQuery({
    queryKey: ['cities', countryId, page, size],

    queryFn: () =>
      LocationApi.cities(countryId, page, size),

    staleTime: 1000 * 60 * 5,

    enabled: Boolean(countryId),

    select: (response) => response.data.data,
  });

  useEffect(() => {
    if (query.data) {
      setCities(query.data);
    }
  }, [query.data, setCities]);

  return {
    cities: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    page: query.data?.page ?? page,
    size: query.data?.size ?? size,
    pages: query.data?.pages ?? 0,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};