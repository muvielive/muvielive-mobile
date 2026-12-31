
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  RefreshControl,
  TouchableOpacity,
  Image
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import Chat from '../../../../../../assets/icons/inbox-chat.png';
import Plus from '../../../../../../assets/icons/plus.png';
import OpenBox from '../../../../../../assets/icons/open-box.png';
import TagBox from '../../../../../../assets/icons/box-tag.png';
import CircleBox from '../../../../../../assets/icons/box-circle.png';
import StatsBox from '../../../../../../assets/icons/box-stats.png';
import RefreshBox from '../../../../../../assets/icons/box-refresh.png';

import BottomTab from '../../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import AppActivityIndicator from '../../../../components/ui/AppActivityIndicator';

import { UserStackParamList } from '../../../../navigation/type';

import { useParentCategories, useSellerDashboard } from '../../hooks';
import GradientButton from '../../../../components/ui/GradientButton';
import { StatsCard } from '../../components/StatsCard';
import { GradStatsCard } from '../../components/GradStatsCard';
import Toggle from '../../../../components/form/Toggle';
import ChartCard from '../../components/ChartCard';
import { useAuthStore } from '../../../auth/store/auth.store';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function SellerDashboardScreen() {
  const isAuthenticated = useAuthStore(state => state.authenticated);
  const navigation = useNavigation<HomeNavigationProp>();

  const [adsIsEnabled, setAdIsEnabled] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigation.navigate('Login')
    }
  }, [isAuthenticated])

  const {
    dashboard,
    isLoading,
    isError,
    refetch,
    isRefetching
  } = useSellerDashboard();

  const onRefresh = useCallback(async () => {
    try {
      await refetch();
    } catch (err) {
      console.log('Failed to refresh dashboard:', err);
    }
  }, [refetch]);

  return (
    <SafeAreaView className="flex-1 bg-black pt-6">
      <ScreenTopCenter
        title="Seller Dashboard"
        rightIconName="ellipsis-horizontal"
        hasAvatar={true}
        screen="seller-dashboard"
      />

      <View className="flex-row items-center justify-between gap-2 mx-4 mt-6 mb-4">
        <TouchableOpacity
          className="w-1/2 flex-row items-center justify-center py-3.5 rounded-lg gap-4 bg-neutral-800"
          onPress={() => navigation.navigate('SellerMarketListings')}
          activeOpacity={0.8}
        >
          <Image
            source={TagBox}
            className="h-6 w-6"
            resizeMode="contain"
          />
          <Text className="text-white text-lg">
            My Listings
          </Text>
        </TouchableOpacity>
        <View className="w-1/2 flex self-center items-center justify-center">
          <GradientButton
            title="Create Listing"
            onPress={() => {
              navigation.navigate('CreateMarketListingWithCat', {
                categoryId: '',
                categoryName: '',
                parentId: ''
              })
            }}
            image={Plus}
            className="w-1/2 rounded-lg"
            textClassName="text-lg"
          // size="sm"
          />
        </View>

      </View>
      <Text className="text-2xl text-white font-bold mt-1 mx-3" >Overview</Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            tintColor="#DD171E"
            colors={['#FF323E']}
            progressBackgroundColor="#222222"
          />
        }
      >
        <View className="flex-1 bg-black px-2 mb-32">
          {isLoading ? (
            <AppActivityIndicator
              visible={isLoading}
              size="large"
              color="#EF233C"
              message="Loading dashboard..."
              fullScreen={true}
            />
          ) :
            <View className="mt-2 gap-4">
              <View className="mr-2 flex-row flex-nowrap items-center justify-between gap-2">
                <GradStatsCard
                  title="Inbox" subtitle="Messages to answer"
                  image={Chat} className="w-1/2" size="md"
                  value={dashboard?.inbox_messages}
                  onPress={() => navigation.navigate('ChatInbox', {type: "market"})}
                />
                <StatsCard title="Active Listings" subtitle="Your visible listings" image={OpenBox} className="w-1/2" size="md" value={dashboard?.active_listings} />
              </View>

              <View className="mr-2 flex-row flex-nowrap items-center justify-between gap-2">
                <StatsCard
                  title="Your Listings"
                  subtitle="All your listings"
                  image={TagBox}
                  className="w-1/2"
                  size="md"
                  value={dashboard?.listings}
                  onPress={() => navigation.navigate('SellerMarketListings')}
                />
                <StatsCard title="Renew Listings" image={RefreshBox} className="w-1/2" size="md" value={dashboard?.inactive_listings} />
              </View>

              <View className="pr-2 flex-row flex-nowrap items-center justify-between gap-2">
                <StatsCard title="Clicks on Listings" subtitle="All your listings" image={StatsBox} className="w-1/2" size="md" value={dashboard?.seller_ratings} />
                <GradStatsCard title="Seller Rating" image={CircleBox} className="w-1/2" size="md" value={dashboard?.inbox_messages} />
              </View>
              <View className="flex items-center justify-center">
                <ChartCard title="Sales Statistics" subtitle="Your total revenue increased by 12% this month" />
              </View>
              <View className="mt-6">
                <View className="flex-row items-center justify-between mb-4">
                  <Text className="text-white text-2xl">Muvie Live Auto Free Ads</Text>
                  <Toggle
                    value={adsIsEnabled}
                    onValueChange={setAdIsEnabled}
                    size="sm"
                  />
                </View>
                <Text className="text-white font-bold">
                  What is the <Text className="text-primary">Auto Free Ads Button</Text>?
                </Text>
                <Text className="text-white">
                  The Auto Free Ads button is an automated, built-in promotional
                  feature designed for sellers on <Text className="text-primary">Muvie Live</Text>.
                  Once activated on your product listing, the system automatically cycles your item
                  into high-visibility promotional zones across the platform
                  without requiring any ad spend or manual campaign setups.
                </Text>
              </View>
            </View>
          }
        </View>
      </ScrollView>

      <BottomTab activeTab="market" />
    </SafeAreaView>
  );
}
