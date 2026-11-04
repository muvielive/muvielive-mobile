import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { LocationApi } from '../api/location.api';
import { useCountryStore } from '../store/country.store';
import { toSelectOptions } from '../../../lib/utils';
import type { CountriesData } from '../api/location.types';

export const useCountries = (
  page = 1,
  size = 500,
) => {
  const setCountries = useCountryStore(
    (state) => state.setCountries,
  );

  const query = useQuery({
    queryKey: ['countries', page, size],

    queryFn: () =>
      LocationApi.countries(page, size),

    staleTime: 1000 * 60 * 5,

    select: (response): CountriesData => {
      const data = response.data.data;

      if (Array.isArray(data)) {
        return {
          items: data,
          total: data.length,
          page,
          size: data.length,
          pages: 1,
        };
      }

      return data;
    },

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setCountries(query.data);
    }
  }, [query.data, setCountries]);

  return {
    countries: toSelectOptions(query.data?.items ?? []),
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