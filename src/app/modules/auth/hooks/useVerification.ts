import { useMutation } from '@tanstack/react-query';

import { AuthApi } from '../api/auth.api';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/type';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export const useVerification = () => {
    const navigation = useNavigation<HomeNavigationProp>();

    return useMutation({
        mutationFn: AuthApi.verify,

        onSuccess: response => {
            const data = response.data;
            navigation.navigate("Login")
        },
    });
};

export const useResendCode = () => {

    return useMutation({
        mutationFn: AuthApi.resendCode,

        onSuccess: response => {
            const data = response.data;
        },
    });
};