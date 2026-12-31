
import axios, {
  type InternalAxiosRequestConfig,
} from 'axios';

import { apiClient } from './api-client';
import { ENDPOINTS } from './endpoints';
import { useAuthStore } from '../modules/auth/store/auth.store';
import { AuthStorage } from '../storage/async-storage';

type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

let refreshPromise: Promise<string> | null = null;
let sessionExpiryPromise: Promise<void> | null = null;

const expireSession = () => {
  if (!sessionExpiryPromise) {
    useAuthStore.getState().logout({ redirectToLogin: true });
    sessionExpiryPromise = AuthStorage.clear().finally(() => {
      sessionExpiryPromise = null;
    });
  }

  return sessionExpiryPromise;
};

apiClient.interceptors.request.use(config => {
  const { accessToken } = useAuthStore.getState();

  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }

  return config;
});

apiClient.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config as RetryConfig | undefined;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const url = originalRequest.url ?? '';

    // Never retry login, registration, or refresh requests.
    const excludedEndpoints = [
      ENDPOINTS.AUTH.LOGIN,
      ENDPOINTS.AUTH.REGISTER,
      ENDPOINTS.AUTH.REFRESH,
    ];

    if (
      originalRequest._retry ||
      excludedEndpoints.some(endpoint => url.includes(endpoint))
    ) {
      return Promise.reject(error);
    }

    const { refreshToken } = useAuthStore.getState();

    if (!refreshToken) {
      await expireSession();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // Concurrent 401 responses share the same refresh request.
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const response = await apiClient.post(
            ENDPOINTS.AUTH.REFRESH,
            { refresh_token: refreshToken },
          );

          const data = response.data.data;

          await AuthStorage.persist(
            data.access_token,
            data.refresh_token,
            data.user,
          );

          useAuthStore.getState().setAuth(
            data.access_token,
            data.refresh_token,
            data.user,
          );

          return data.access_token as string;
        })();
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers.set(
        'Authorization',
        `Bearer ${newAccessToken}`,
      );

      return await apiClient(originalRequest);
    } catch (refreshError) {
      await expireSession();

      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  },
);
