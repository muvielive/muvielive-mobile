import { useMutation } from "@tanstack/react-query";

import { AuthApi } from "../api/auth.api";
import { AuthStorage } from "../../../storage/async-storage";
import { useAuthStore } from "../store/auth.store";
import { useNavigation } from "@react-navigation/native";
import { AppStackParamList, AuthStackParamList } from "../../../navigation/type";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";


 type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export const useLogout = () => {
  const clearAuth = useAuthStore((state) => state.logout);
 const navigation = useNavigation<HomeNavigationProp>();
  return useMutation({
    mutationFn: AuthApi.logout,

    onSettled: async () => {
      await AuthStorage.clear();
      clearAuth();
      navigation.navigate("Login");
    },
  });
};