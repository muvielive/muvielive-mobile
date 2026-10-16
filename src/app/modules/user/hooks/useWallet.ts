import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { WalletApi } from '../api/wallet.api';

export const useWallet = () => {
  return useQuery({
    queryKey: ['wallet'],

    queryFn: async () => {
      const response = await WalletApi.get();

      return response;
    },

    select: response => response.data.data,
  });
};

export const useToken = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      reference,
      tokenId,
    }: {
      reference: string;
      tokenId: string;
    }) => {
      const response = await WalletApi.verifyWalletTopup({
        reference: reference,
        token_id: tokenId,
      });

      return response.data.data;
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });
};
