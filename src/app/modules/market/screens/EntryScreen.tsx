import React, {
  useState,
} from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Image,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

import Logo from "../../../../../assets/logos/red-white-icon.png";
import BottomTab from '../../../components/ui/BottomTab';
import Button from '../../../components/utils/Button';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList, MarketAction } from '../../../navigation/type';
import GradientButton from '../../../components/ui/GradientButton';
import { useRedirectStore } from '../../auth/store/auth.store';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export function EntryScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();

  const setValue = useRedirectStore((state) => state.setValue);

  const handleMarketAction = (action: MarketAction) => {
    setValue(action);
    navigation.navigate('Login', { marketAction: action });
  };

  return (
    <SafeAreaView className="flex-1 bg-black pt-8 px-2">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="mb-20">
          <View
            className="flex-row items-center justify-between mb-4"
            style={{
              paddingTop: insets.top,
            }}
          >
            <Text className="text-white text-3xl font-bold"></Text>

            <TouchableOpacity
              className="h-12 w-12 items-center justify-center rounded-full bg-white/20 mr-2"
              onPress={() => navigation.goBack()}
            >
              <Ionicons
                name="close-sharp"
                size={24}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
          <View className="flex-col items-center gap-1 px-6 pt-2">
            <Image
              source={Logo}
              resizeMode="contain"
              className="h-20 w-20"
            />
            <View className="items-center gap-3 my-4">
              <Text className="text-white text-2xl font-bold">
                Welcome to Muvie Live Marketplace
              </Text>
              <Text className="text-white text-center text-[1.3rem]">
                Buy,sell, and Trade with your community in real time
                Whether you are clearing out your space. or scaling
                your own shop, Muvie Live makes trading effortless,
                fast, and secure.
              </Text>
            </View>
          </View>
          <View className="flex-1 items-center justify-center gap-1 px-6 py-6">
            <View className="w-1/2 flex self-center items-center justify-center mt-4">
              <GradientButton
                title="SELL"
                onPress={() => handleMarketAction('SellerDashboard')}
                className="w-full rounded-xl"
                textClassName="text-xl"
                size="md"
              />
            </View>
            <Text className="text-white text-center text-xl">
              List your items with ease and connect to directly with ready buyers.
            </Text>
          </View>
          <View className="flex-1 items-center justify-center gap-1 px-6 py-6">
            <View className="w-1/2 flex self-center items-center justify-center mt-4">
              <GradientButton
                title="BUY"
                onPress={() => handleMarketAction('MarketCategories')}
                className="w-full rounded-xl"
                textClassName="text-xl"
                size="md"
              />
            </View>
            <Text className="text-white text-center text-xl">
              Discover great deals and enjoy smooth transactions.
            </Text>
          </View>
          <View className="flex-1 items-center justify-center gap-1 px-6 pt-3 mt-10">
            <Text className="text-white text-center text-2xl font-semibold">
              Experience a vibrant interactive Marketplace where commerce meets
              engagement.
            </Text>
          </View>
        </View>
      </ScrollView>
      <BottomTab activeTab='market' />
    </SafeAreaView>
  );
}