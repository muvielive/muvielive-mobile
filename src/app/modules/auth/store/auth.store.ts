import { create } from 'zustand';

import type { OnlineStatus, User } from '../api/auth.types';
import { Wallet } from '../../user/api/wallet.types';

interface AuthState {
  authenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  onlineStatus: OnlineStatus | null;
  wallet: Wallet | null | undefined;

  setAuth: (accessToken: string, refreshToken: string, user: User, onlineStatus?: OnlineStatus, wallet?: Wallet) => void;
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
  onlineStatus: null,
  wallet: null,

  setAuth: (accessToken, refreshToken, user, onlineStatus, wallet) =>
    set(state => ({
      authenticated: true,
      accessToken,
      refreshToken,
      user,
      onlineStatus,
      wallet: wallet ?? state.wallet,
    })),

  logout: () =>
    set({ authenticated: false, accessToken: null, refreshToken: null, user: null, onlineStatus: null, wallet: null }),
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