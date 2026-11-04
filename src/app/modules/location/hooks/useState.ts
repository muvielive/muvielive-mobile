import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { LocationApi } from '../api/location.api';
import { useStateStore } from '../store/state.store';

export const useStates = (countryId: string) => {
  const setStates = useStateStore(
    (state) => state.setStates,
  );

  const query = useQuery({
    queryKey: ['states', countryId],

    queryFn: () =>
      LocationApi.states(countryId),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setStates(query.data);
    }
  }, [query.data, setStates]);

  return {
    states: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};