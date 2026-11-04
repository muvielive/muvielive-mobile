import { create } from 'zustand';

import type { User } from '../api/auth.types';
import { Wallet } from '../../user/api/wallet.types';

interface AuthState {
  authenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  wallet: Wallet | null | undefined;

  setAuth: (accessToken: string, refreshToken: string, user: User, wallet?: Wallet) => void;
  logout: () => void;
}

interface VerificationState {
  email: string | null;

  setVerification: (email: string) => void;
  clearEmail: () => void;
}

export const useAuthStore = create<AuthState>(set => ({
  authenticated: false,
  accessToken: null,
  refreshToken: null,
  user: null,
  wallet: null,

  setAuth: (accessToken, refreshToken, user, wallet) =>
    set(state => ({
      authenticated: true,
      accessToken,
      refreshToken,
      user,
      wallet: wallet ?? state.wallet,
    })),

  logout: () =>
    set({ authenticated: false, accessToken: null, refreshToken: null, user: null, wallet: null }),
}));

export const useVerificationStore = create<VerificationState>(set => ({
  email: null,

  setVerification: (email) =>
    set(state => ({
      email: email ?? state.email
    })),

  clearEmail: () =>
    set({ email: null }),
}));