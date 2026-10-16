import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { CreditApi } from '../api/credit.api';

export const useCredit = () => {
    const [credits, setCredits] = useState([]);

  const query = useQuery({
    queryKey: ['credits'],

    queryFn: () =>
      CreditApi.list(),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setCredits(query.data);
    }
  }, [query.data, setCredits]);

  return {
    credits: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};