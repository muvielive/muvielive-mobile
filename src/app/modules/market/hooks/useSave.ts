import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { MarketApi } from '../api/market.api';
import type { MarketListingSave } from '../api/market.types';
import { useSaveStore } from '../store/save.store';

export const useSaves = () => {
  const setSaves = useSaveStore(
    (state) => state.setSaves,
  );

  const query = useQuery({
    queryKey: ['market-listing-saves'],

    queryFn: () =>
      MarketApi.getSaves(),

    staleTime: 1000 * 60 * 5,

    select: (response) => response.data.data,

    placeholderData: (previousData) => previousData,
  });

  useEffect(() => {
    if (query.data) {
      setSaves(query.data); 
    }
  }, [query.data, setSaves]);

  return {
    saves: query.data ?? [],

    isLoading2: query.isLoading,
    isFetching2: query.isFetching,
    isError2: query.isError,
    error2: query.error,

    refetch: query.refetch,
    isRefetching2: query.isRefetching
  };
};

export const useSave = (listingId: string | null) => {
  return useQuery({
    queryKey: ['market-listing-save', listingId],

    queryFn: async () => {

      const response = await MarketApi.getSave(listingId!);

      return response;
    },

    enabled: !!listingId,

    select: (response) => response.data.data,
  });
};

export const useAddSave = (listingId: string | null) => {
  const queryClient = useQueryClient();

  return useMutation<MarketListingSave, Error, string | void>({
    mutationFn: async (requestedMovieId) => {
      const targetListingId = requestedMovieId || listingId;
      if (!targetListingId) {
        throw new Error('A listing ID is required to save a listing item.');
      }

      const response = await MarketApi.addSave(targetListingId);
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['saves'] });
    },
  });
};

export const useDeleteSave = () => {
  return useMutation({
    mutationFn: async ({
      listingId,
    }: {
      listingId: string;
    }) => {
      const response = await MarketApi.removeSave(listingId);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to remove saved listing');
      }

      return response.data.data;
    },
  });
};