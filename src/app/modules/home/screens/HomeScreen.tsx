import React, { useState } from 'react';
import {
  ScrollView,
  View,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { HeroBanner } from '../components/HeroBanner';
import BottomTab from '../../../components/ui/BottomTab';
import ScreenTop from '../../../components/ui/ScreenTop';

import { Hit } from '../components/Hit';
import { Trending } from '../components/Trending';
import { Action } from '../components/Action';
import { GlobalScrollView } from '../../../components/utils/GlobalScrollView';

export function HomeScreen() {
  const [tab, setTab] = useState('home');
  const [isScrolled, setIsScrolled] = useState(false);

  const handleScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setIsScrolled(offsetY > 80);
  };

  return (
    <SafeAreaView
      className="flex-1 bg-black"
      edges={['left', 'right', 'bottom']}
    >
      <View className="flex-1 bg-black pb-16">
        <ScreenTop compact={isScrolled} />

        <GlobalScrollView
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          <HeroBanner />

          <Hit />
          <Trending />
          <Action />

        </GlobalScrollView>
      </View>

      <BottomTab activeTab="home" />
    </SafeAreaView>
  );
}