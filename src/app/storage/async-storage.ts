import { SecureStorage } from './secure-storage';

import type { User } from '../modules/auth/api/auth.types';
import type { Wallet } from '../modules/user/api/wallet.types';

const SECURE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',

  WALLET: 'wallet',
};

interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: User;
  wallet: Wallet | null
}

export const AuthStorage = {
  async persist(accessToken: string, refreshToken: string, user: User, wallet?: Wallet) {
    await SecureStorage.set(SECURE_KEYS.ACCESS_TOKEN, accessToken);
    await SecureStorage.set(SECURE_KEYS.REFRESH_TOKEN, refreshToken);
    await SecureStorage.set(SECURE_KEYS.USER, JSON.stringify(user));
    if (wallet) {
      await SecureStorage.set(SECURE_KEYS.WALLET, JSON.stringify(wallet));
    }

  },

  async load(): Promise<AuthSession | null> {
    const accessToken = await SecureStorage.get(SECURE_KEYS.ACCESS_TOKEN);
    const refreshToken = await SecureStorage.get(SECURE_KEYS.REFRESH_TOKEN);
    const userRaw = await SecureStorage.get(SECURE_KEYS.USER);
    const walletRaw = await SecureStorage.get(SECURE_KEYS.WALLET);

    if (!accessToken || !refreshToken || !userRaw) {
      return null;
    }
    const user = JSON.parse(userRaw) as User;
    const wallet = walletRaw ? JSON.parse(walletRaw) as Wallet : null;
    return {
      accessToken,
      refreshToken,
      user,
      wallet
    };
  },

  async clear() {
    await SecureStorage.remove(SECURE_KEYS.ACCESS_TOKEN);
    await SecureStorage.remove(SECURE_KEYS.REFRESH_TOKEN);
    await SecureStorage.remove(SECURE_KEYS.USER);
    await SecureStorage.remove(SECURE_KEYS.WALLET);
  },
};

interface WalletSession {
  wallet: Wallet;
}

export const WalletStorage = {
  async persist(wallet: Wallet) {
    await SecureStorage.set(SECURE_KEYS.WALLET, JSON.stringify(wallet));

  },

  async load(): Promise<WalletSession | null> {
    const walletRaw = await SecureStorage.get(SECURE_KEYS.WALLET);

    if ( !walletRaw) {
      return null;
    }
    const wallet = JSON.parse(walletRaw) as Wallet;
    return {
      wallet,
    };
  },

  async clear() {
    await SecureStorage.remove(SECURE_KEYS.WALLET);
  },
};