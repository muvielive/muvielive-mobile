import React from 'react';
import { SafeAreaView, Text, View } from 'react-native';
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';

export function LiveAuctionsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-black px-2">
      <ScreenTopCenter title="Live Auctions" />
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-center text-xl text-white">
          Live auctions are coming soon.
        </Text>
      </View>
    </SafeAreaView>
  );
}
