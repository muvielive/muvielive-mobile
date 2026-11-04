import { useMutation } from '@tanstack/react-query';

import { AuthApi } from '../api/auth.api';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../../navigation/type';
import { useVerificationStore } from '../store/auth.store';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export const useRegister = () => {
    const navigation = useNavigation<HomeNavigationProp>();
    const setVerification = useVerificationStore(
        state => state.setVerification,
    );

    return useMutation({
        mutationFn: AuthApi.register,

        onSuccess: (_response, variables) => {
            setVerification(variables.email);
            navigation.navigate("Verify")
        },
    });
};