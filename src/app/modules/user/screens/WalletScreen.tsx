import React from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  useWindowDimensions,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import TokenIcon from '../../../../../assets/icons/token.png';
import { useAuthStore } from '../../auth/store/auth.store';
import GradButton from '../../../components/utils/GradButton';
import type { UserStackParamList } from '../../../navigation/type';
import { useWallet } from '../hooks';
import { formatNumber, toInteger } from '../../../lib/utils';

type WalletNavigationProp = NativeStackNavigationProp<
  UserStackParamList,
  'Wallet'
>;

export function WalletScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(state => state.user);
  const navigation = useNavigation<WalletNavigationProp>();

  const { data: wallet, isLoading, isError } = useWallet();

  const openTopup = () => {
     navigation.navigate('Topup');
  };

  return (
    <SafeAreaView className="flex-1 bg-black pt-16">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          className="flex-row items-center justify-between mb-4"
          style={{
            paddingTop: insets.top + 16,
            position: 'relative',
          }}
        >
          <TouchableOpacity
            className="h-12 w-12 items-center justify-center mr-2"
            onPress={() => navigation.goBack()}
            style={{
              position: 'absolute',
              left: 0,
            }}
          >
            <Ionicons name="chevron-back" size={30} color="#fff" />
          </TouchableOpacity>

          <Text
            className="text-white text-2xl font-semibold"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              textAlign: 'center',
              zIndex: -1,
            }}
          >
            My Wallet
          </Text>
        </View>

        <View className="flex flex-row items-center justify-center mt-6 gap-6">
          <View className="w-36 h-36 items-center text-center gap-4">
            <View className="flex-row items-center gap-2">
            <Image source={TokenIcon} className="h-6 w-6" />
            <Text className="text-white text-2xl font-semibold">
              {formatNumber(toInteger(wallet?.balance))}
            </Text>
            </View>
            <Text className="text-white text-2xl font-semibold">Tokens</Text>
          </View>
          <View className="w-36 h-36 items-center text-center gap-4"> 
            <View className="flex-row items-center gap-2">
            <Image source={TokenIcon} className="h-6 w-6" />
            <Text className="text-white text-3xl font-semibold">{formatNumber(toInteger(890))}</Text>
            </View>
            <Text className="text-white text-2xl font-semibold">Bonus</Text>
          </View>
        </View>

        <View className="-mt-6">
          <GradButton title="Top Up" onClick={openTopup} />
        </View>
        <View className={`flex-col py-4 shadow-md mx-2 mt-4 gap-2`}>
          <TouchableOpacity
            className="flex flex-row justify-between items-center pl-2 pr-2"
            onPress={() => navigation.navigate('Wallet')}
          >
            <View className="flex-row">
              <View className="mx-4">
                <Text className="text-white text-[18px] font-semibold">
                  Top-Up History
                </Text>
              </View>
            </View>
            <View className="">
              <Ionicons name="chevron-forward" size={30} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>
        <View className={`flex-col py-4 shadow-md mx-2 mt-3 gap-2`}>
          <TouchableOpacity
            className="flex flex-row justify-between items-center pl-2 pr-2"
            onPress={() => navigation.navigate('Wallet')}
          >
            <View className="flex-row">
              <View className="mx-4">
                <Text className="text-white text-[18px] font-semibold">
                  Other Benefits History
                </Text>
              </View>
            </View>
            <View className="">
              <Ionicons name="chevron-forward" size={30} color="#fff" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
