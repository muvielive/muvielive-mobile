import { create } from 'zustand';

import type { Wallet } from '../api/wallet.types';

interface WalletState {
  wallet: Wallet | null;
  setWallet: (wallet: Wallet) => void;
}

export const useWalletStore = create<WalletState>(set => ({
  wallet: null,

  setWallet: (wallet) =>
    set({ wallet }),
}));