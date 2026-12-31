import React, { useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    Image,

} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { UserStackParamList } from '../../../navigation/type';
import { useCredit, useToken } from '../hooks';
import { TokenCard } from '../components/TokenCard';
import type { Credit } from '../api/credit.types';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import { useToast } from "../../../components/ui/ToastProvider";
import { formatNumber, getApiErrorMessage } from "../../../lib/utils";
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';
import { useWalletStore } from '../store/wallet.store';
import TokenIcon from '../../../../../assets/icons/token.png';
import { useAuthStore } from '../../auth/store/auth.store';
import GradientButton from '../../../components/ui/GradientButton';

type WalletNavigationProp = NativeStackNavigationProp<
    UserStackParamList,
    'Wallet'
>;

export function TopupScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<WalletNavigationProp>();

    const { credits } = useCredit();
    const [visible, setVisible] = useState(false);
    const [selectedCredit, setSelectedCredit] =
        useState<Credit | null>(null);
    const toast = useToast();
    const wallet = useAuthStore(state => state.wallet);

    const verifyToken = useToken();
    const handleSelectCredit = (credit: Credit) => {
        setSelectedCredit(credit);
        setVisible(true);
    };

    const handleVerify = async () => {
        if (!selectedCredit) {
            return;
        }

        try {
            await verifyToken.mutateAsync({
                reference: 'ywtteeer',
                tokenId: selectedCredit.id,
            });
            toast.success('Wallet top-up verified');
            setVisible(false);
            navigation.navigate("Wallet")
        } catch (error: unknown) {
            toast.error(
                getApiErrorMessage(error, 'Wallet top-up verification failed')
            );
        }
    }


    return (
        <SafeAreaView className="flex-1 bg-black pt-16">
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <ScreenTopCenter title="Top Up" />

                {/* Credits */}
                <View className="mx-2 mt-4 flex-row flex-wrap py-4">
                    {credits.map((token: Credit) => (
                        <TouchableOpacity
                            key={token.id}
                            className="w-1/2 p-1"
                            onPress={() => handleSelectCredit(token)}
                        >
                            <TokenCard token={token} />
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
            <BottomSheetModal
                visible={visible}
                onClose={() => setVisible(false)}
                title="Top Up Wallet"
                height="32%"
                backgroundColor="#282626"
                topRadius={38}
                headerClass="px-2"
            >
                {selectedCredit && (
                    <View className="flex-1 px-4 mt-8">
                        <TokenCard token={selectedCredit} />
                        <View className="flex-row items-center justify-between my-3">
                            <Text className="text-white/50">Current Balance: </Text>
                            <View className="flex-row items-center gap-1">
                                <Image source={TokenIcon} className="h-4 w-4" />
                                <Text className="text-white text-xl">
                                    {formatNumber(wallet?.balance)}
                                </Text>
                            </View>
                        </View>
                        <View className="w-full flex self-center items-center justify-center mt-6">
                            <GradientButton
                                title={verifyToken.isPending ? 'Verifying...' : 'Top Up'}
                                onPress={handleVerify}
                                className="w-full rounded-xl"
                                textClassName="text-xl"
                                size="md"
                            />
                        </View>
                    </View>
                )}
            </BottomSheetModal>
        </SafeAreaView>
    );
}