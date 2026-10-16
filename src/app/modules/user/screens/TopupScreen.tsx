import React, { useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,

} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import type { UserStackParamList } from '../../../navigation/type';
import { useCredit, useToken } from '../hooks';
import { TokenCard } from '../components/TokenCard';
import type { Credit } from '../api/credit.types';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import { useToast } from "../../../components/ui/ToastProvider";
import { getApiErrorMessage } from "../../../lib/utils";
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';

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
                height="45%"
                backgroundColor="#111827"
            >
                {selectedCredit && (
                    <View className="flex-1">
                        <TokenCard token={selectedCredit} />

                        <TouchableOpacity
                            className="mt-6 rounded-xl bg-white p-4"
                            onPress={handleVerify}
                            disabled={verifyToken.isPending}
                        >
                            <Text className="text-center text-xl font-bold text-primary">
                                {verifyToken.isPending ? 'Verifying...' : 'Continue'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </BottomSheetModal>
        </SafeAreaView>
    );
}