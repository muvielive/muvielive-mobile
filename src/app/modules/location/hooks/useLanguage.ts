import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import { LocationApi } from '../api/location.api';
import { toSelectOptions } from '../../../lib/utils';
import type { LanguagesData } from '../api/location.types';
import { useLanguageStore } from '../store/language.store';

export const useLanguage = () => {
  const setLanguages = useLanguageStore(
    (state) => state.setLanguages,
  );

  const query = useQuery({
    queryKey: ['languages'],

    queryFn: () =>
      LocationApi.languages(),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setLanguages(query.data);
    }
  }, [query.data, setLanguages]);

  return {
    languages: toSelectOptions(query.data ?? []),

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};