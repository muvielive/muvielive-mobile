
import { create } from 'zustand';

import type { OnlineStatus, User } from '../api/auth.types';
import type { Wallet } from '../../user/api/wallet.types';
import { MarketAction } from '../../../navigation/type';

// ============================================
// AUTH STORE
// ============================================

interface AuthState {
    authenticated: boolean;
    loginRequired: boolean;

    accessToken: string | null;
    refreshToken: string | null;

    user: User | null;
    onlineStatus: OnlineStatus | null;
    wallet: Wallet | null | undefined;

    updateUser: (user: User) => void;

    setAuth: (
        accessToken: string,
        refreshToken: string,
        user: User,
        onlineStatus?: OnlineStatus,
        wallet?: Wallet,
    ) => void;

    logout: (options?: { redirectToLogin?: boolean }) => void;
}

interface RedirectState {
  value: MarketAction;
  setValue: (newValue: MarketAction) => void;
  clearValue: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    authenticated: false,
    loginRequired: false,

    accessToken: null,
    refreshToken: null,

    user: null,
    onlineStatus: null,
    wallet: null,

    updateUser: (user) => set({ user }),

    // Authenticate user and save post-login destination
    setAuth: (
        accessToken: string,
        refreshToken: string,
        user: User,
        onlineStatus?: OnlineStatus,
        wallet?: Wallet,
    ) =>
        set((state) => ({
            authenticated: true,
            loginRequired: false,

            accessToken,
            refreshToken,

            user,
            onlineStatus: onlineStatus ?? state.onlineStatus,

            wallet: wallet ?? state.wallet,

        })),

    // Logout user
    logout: (options) =>
        set({
            authenticated: false,
            loginRequired: options?.redirectToLogin ?? false,

            accessToken: null,
            refreshToken: null,

            user: null,
            onlineStatus: null,
            wallet: null,

        }),
}));


// ============================================
// EMAIL VERIFICATION STORE
// ============================================

interface VerificationState {
    email: string | null;

    setVerification: (email: string) => void;
    clearEmail: () => void;
}

export const useVerificationStore = create<VerificationState>((set) => ({
    email: null,

    setVerification: (email: string) =>
        set({
            email,
        }),

    clearEmail: () =>
        set({
            email: null,
        }),
}));

export const useRedirectStore = create<RedirectState>((set) => ({
  value: 'Home',
  setValue: (newValue) => set({ value: newValue }),
  clearValue: () => set({ value: 'Home' }),
}));
