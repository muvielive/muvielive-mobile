import { useMutation } from '@tanstack/react-query';

import { AuthApi } from '../api/auth.api';
import { AuthStorage } from '../../../storage/async-storage';
import { useAuthStore, useRedirectStore } from '../store/auth.store';

import type { LoginRequest } from '../api/auth.types';
import type { AppStackParamList } from '../../../navigation/type';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSidebarStore } from '../../../stores/sidebar.store';

interface LoginMutationPayload {
  credentials: LoginRequest;
}

type HomeNavigationProp = NativeStackNavigationProp<AppStackParamList>;

export const useLogin = () => {
  const setAuth = useAuthStore(state => state.setAuth);
  const navigation = useNavigation<HomeNavigationProp>();
  const value = useRedirectStore((state) => state.value);
  const closeSidebar = useSidebarStore(state => state.close);

  return useMutation({
    mutationFn: ({ credentials }: LoginMutationPayload) =>
      AuthApi.login(credentials),

    onSuccess: async (response) => {
      const data = response.data.data;

      const wallet = data.user.wallet ?? undefined;

      await AuthStorage.persist(
        data.access_token,
        data.refresh_token,
        data.user,
        data.online_status,
        wallet
      );

      setAuth(
        data.access_token,
        data.refresh_token,
        data.user,
        data.online_status,
        wallet,
      );
      navigation.navigate(value);
      closeSidebar();
    },
  });
};