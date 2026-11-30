import React, {
    useEffect,
    useState,
} from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    ActivityIndicator,
    Image,
    useWindowDimensions,
    TouchableOpacity,
    Pressable,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type {
    AuthStackParamList,
    UserStackParamList,
} from '../../../navigation/type';
import Logo from "../../../../../assets/logos/red-white-icon.png";
import Agreement from "../../../../../assets/icons/agreement.png";
import Google from "../../../../../assets/icons/google.png";
import Apple from "../../../../../assets/icons/apple.png";
import { useVerification, useResendCode } from '../hooks';

import { getApiErrorMessage } from "../../../lib/utils";
import LinearGradient from 'react-native-linear-gradient';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';
import DigitBox from '../../../components/form/DigitalBox';
import { useVerificationStore } from '../store/auth.store';
import Alert from '../../../components/ui/Alert';
import { ResponseNotifier } from '../../../components/ui/ResponseNotifier';
import type { ResponseType } from '../../../components/ui/ResponseNotifier';
import GradientButton from '../../../components/ui/GradientButton';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export function VerificationScreen() {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<HomeNavigationProp>();

    const verification = useVerification();
    const resendCode = useResendCode();
    const email = useVerificationStore((state) => state.email);
    const [code, setCode] = useState('');
    const [resendCountdown, setResendCountdown] = useState(120);

    useEffect(() => {
        if (resendCountdown <= 0) {
            return;
        }

        const timer = setTimeout(() => {
            setResendCountdown(current => Math.max(current - 1, 0));
        }, 1000);

        return () => clearTimeout(timer);
    }, [resendCountdown]);

    const [alert, setAlert] = useState<{
        title: string;
        message: string;
        showConfirm: boolean;
    } | null>(null);

    const [notifier, setNotifier] = useState<{
        visible: boolean;
        type: ResponseType;
        title: string;
        message: string;
    }>({
        visible: false,
        type: 'info',
        title: '',
        message: '',
    });

    function showAlert(title: string, message: string, showConfirm: boolean) {
        setAlert({ title, message, showConfirm });
    }


    const showNotifier = (
        type: ResponseType,
        title: string,
        message: string,
    ) => {
        setNotifier({ visible: true, type, title, message });
    };

    const handleResendCode = async () => {
        if (!email) {
            showAlert(
                'An Error Occurred!',
                'Please check your email address',
                true,
            );
            return;
        }

        try {
            await resendCode.mutateAsync({ email });
            setResendCountdown(120);
            showNotifier(
                'success',
                'Code Sent',
                'A new verification code has been sent to your email.',
            );
        } catch (error: unknown) {
            const message =
                getApiErrorMessage(error, 'Unable to resend verification code') ??
                'Unable to resend verification code';

            showAlert('Resend Error', message, true);
        }
    };

    const formattedCountdown = `${Math.floor(resendCountdown / 60)
        .toString()
        .padStart(2, '0')}:${(resendCountdown % 60)
            .toString()
            .padStart(2, '0')}`;

    const handleVerification =
        async () => {
            if (!email) {
                showAlert(
                    'An Error Occurred!',
                    'Please check your email address',
                    true
                );
                return;
            }

            if (!code.trim()) {
                showAlert(
                    "Code is required!",
                    "You must provide the verification sent to your email.",
                    true
                );
                return;
            }

            try {
                await verification.mutateAsync({
                    email,
                    code,
                });
                showNotifier(
                    'success',
                    'Verification Successful',
                    'Your account has been verified successfully. Kindly login to your account.',
                );

                navigation.navigate('Login');
            } catch (error: any) {
                const message =
                    getApiErrorMessage(error, "Verification failed") ??
                    'Verification failed';

                showAlert(
                    'Verification Error',
                    message,
                    true
                );
            }
        };

    return (
        <SafeAreaView className="flex-1 bg-black pt-8">
            <ScrollView showsVerticalScrollIndicator={false}>
                <View
                    className="flex-row justify-between pl-2"
                    style={{
                        paddingTop: insets.top + 1,
                    }}
                >
                    <View></View>
                    <TouchableOpacity
                        className="h-11 w-11 items-center justify-center rounded-full bg-white/20"
                        onPress={() => navigation.navigate('Login')}
                    >
                        <Ionicons
                            name="close"
                            size={28}
                            color="#fff"
                        />
                    </TouchableOpacity>
                </View>
                <View className="flex-col items-center gap-1 px-6 pt-6">
                    <Image
                        source={Logo}
                        resizeMode="contain"
                        className="h-24 w-24"
                    />

                    <View className="items-center gap-3 mb-4">
                        <Text className="text-white text-3xl font-bold">Account Verification</Text>
                        <Text className="text-white/70 text-center text-[1.3rem]">
                            Enter the 6-digits code sent to your Email Address to verify your account.
                        </Text>
                    </View>

                    <DigitBox
                        length={6}
                        value={code}
                        onChange={setCode}
                        onComplete={(value) => {
                            console.log('OTP:', value);
                        }}
                        activeBoxClassName="border-primary"
                        boxClassName="rounded-lg"
                    />

                    {verification.isPending ? (
                        <AppActivityIndicator
                            visible={verification.isPending}
                            fullScreen
                            message="Verifying your account..."
                        />
                    ) : (
                        // <View className="mt-3 flex-row gap-3">
                        //     <Pressable
                        //         className="h-14 flex-1 overflow-hidden rounded-lg"
                        //         onPress={handleVerification}
                        //     >
                        //         <LinearGradient
                        //             colors={['#DD171E', '#FF323E']}
                        //             start={{ x: 0, y: 1 }}
                        //             end={{ x: 1, y: 0 }}
                        //             style={{
                        //                 flex: 1,
                        //                 flexDirection: 'row',
                        //                 alignItems: 'center',
                        //                 justifyContent: 'center',
                        //             }}
                        //         >
                        //             <Text className="ml-2 font-bold text-xl text-white">
                        //                 Verify
                        //             </Text>
                        //         </LinearGradient>
                        //     </Pressable>
                        // </View>
                        <View className="w-full flex self-center items-center justify-center mt-4">
                            <GradientButton
                                title="Verify"
                                onPress={handleVerification}
                                className="w-full rounded-lg"
                                textClassName="text-xl"
                                size="md"
                            />
                        </View>
                    )}
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{
                            disabled: resendCountdown > 0 || resendCode.isPending,
                        }}
                        disabled={resendCountdown > 0 || resendCode.isPending}
                        onPress={handleResendCode}
                        className="mt-5 items-center py-2"
                    >
                        <Text
                            className={`text-base font-semibold ${resendCountdown > 0 || resendCode.isPending
                                    ? 'text-white/50'
                                    : 'text-primary'
                                }`}
                        >
                            {resendCode.isPending
                                ? 'Sending code...'
                                : resendCountdown > 0
                                    ? `Resend code in ${formattedCountdown}`
                                    : 'Resend code'}
                        </Text>
                    </Pressable>
                </View>

                <View className="gap-3 mt-10 mb-5 px-4">
                    <Image
                        source={Agreement}
                        resizeMode="contain"
                        className="h-20 w-20"
                    />
                    <Text className='text-white text-[1.1rem]'>
                        Your Muvie Live  Account information is used to allow
                        you to sign in securely and  access your data.
                        Muvie Live records certain data for security, support
                        and reporting purposes. if you agree, Muvie Live may
                        also use your Muvie Live Account to send you marketing
                        emails and communications, including based on your
                        use of Muvie Live services.
                    </Text>
                    <Text className="text-white">
                        See how your data is managed...
                    </Text>
                </View>
                <Alert
                    visible={alert !== null}
                    title={alert?.title}
                    message={alert?.message}
                    showConfirm={true}
                    onClose={() => setAlert(null)}
                    onConfirm={() => setAlert(null)}
                />
                <ResponseNotifier
                    visible={notifier.visible}
                    type={notifier.type}
                    title={notifier.title}
                    message={notifier.message}
                    onClose={() =>
                        setNotifier(previous => ({
                            ...previous,
                            visible: false,
                        }))
                    }
                />
            </ScrollView>
        </SafeAreaView>
    );
}