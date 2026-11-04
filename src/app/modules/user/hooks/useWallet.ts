import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { WalletApi } from '../api/wallet.api';
import { WalletStorage } from '../../../storage/async-storage';
import type { Wallet } from '../api/wallet.types';
import { useWalletStore } from '../store/wallet.store';

export const useWallet = () => {
  return useQuery({
    queryKey: ['wallet'],

    queryFn: async () => (await WalletApi.get()).data.data,
  });
};

export const useToken = () => {
  const setWallet = useWalletStore(state => state.setWallet);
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

    onSuccess: async wallet => {
      queryClient.setQueryData<Wallet>(['wallet'], wallet);
      await WalletStorage.persist(wallet);

      setWallet(wallet);
    },
  });
};
