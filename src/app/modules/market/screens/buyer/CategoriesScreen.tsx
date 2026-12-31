
import React, { useMemo, useState } from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  RefreshControl
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Box from '../../../../../../assets/icons/box-tag.png';
import Plus from '../../../../../../assets/icons/plus.png';

import BottomTab from '../../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import SearchInput from '../../../../components/form/SearchInput';

import { UserStackParamList } from '../../../../navigation/type';

import CategoryGrid, { CategoryItem } from '../../components/CategoryGrid';
import { useParentCategories } from '../../hooks';
import { CategorySkeleton } from '../../../../components/ui/loaders';
import { Category } from '../../api/market.types';
import { GlobalScrollView } from '../../../../components/utils/GlobalScrollView';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function CategoriesScreen() {
  const navigation = useNavigation<HomeNavigationProp>();

  const [search, setSearch] = useState('');

  const {
    categories,
    isLoading,
    isError,
  } = useParentCategories();

  // Filter categories in real time
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return categories;
    }

    return categories.filter(category =>
      category.name.toLowerCase().includes(query)
    );
  }, [categories, search]);

  const handleSearch = () => {
    // Filtering already happens while typing.
    // This also supports submitting the keyboard search action.
  };

  const handleNav = (category: CategoryItem) => {
    if (category.type === 'job' || category.type === 'service') {
      navigation.navigate('MarketJobServiceCategories', {
        categoryId: category.id,
        categoryName: category.name,
        categoryType: category.type,
        parentId: category.parent_id,
      });
    } else {
      navigation.navigate('MarketSubCategories', {
        categoryId: category.id,
        categoryName: category.name,
        parentId: category.parent_id,
        categoryType: category.type,
        childCount: category.children?.length
      });
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-black pt-6">
      <ScreenTopCenter
        title="Muvie Live Marketplace"
        rightIconName="ellipsis-horizontal"
        screen="listing-categories"
      />

      <View className="flex-row items-center justify-between px-4 mt-6 mb-4 gap-6">
        <SearchInput
          value={search}
          onChangeText={setSearch}
          onSearch={handleSearch}
          placeholder="Search items..."
          containerClassName="flex-1 mr-2 border border-white/80 h-12"
        />

        <TouchableOpacity
          className="flex-row items-center justify-content gap-1"
          onPress={() => { }}
        >
          <Ionicons name="location" size={20} color="#fff" />

          <Text className="text-white text-xl font-medium">
            Lagos
          </Text>
        </TouchableOpacity>
      </View>

      <View className="flex-row items-center justify-between px-4 mb-4 gap-2">
        <TouchableOpacity
          className="w-1/2 flex-row items-center justify-center py-3 rounded-lg bg-neutral-800 gap-4"
          onPress={() => {
            navigation.navigate('MarketListings', {})
          }}
        >
          <Text className="text-white text-xl font-medium">
            Trending
          </Text>

          <Image
            source={Box}
            className="h-6 w-6"
            resizeMode="contain"
          />
        </TouchableOpacity>

        <TouchableOpacity
          className="w-1/2 flex-row items-center justify-center py-3 rounded-lg bg-neutral-800 gap-4"
          onPress={() => {
            navigation.navigate('SellerDashboard')
          }}
        >
          <Text className="text-white text-xl font-medium">
            Sell
          </Text>

          <Image
            source={Plus}
            className="h-5 w-5"
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      <GlobalScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 bg-black px-2 mb-32">

          <Text className="text-white text-xl font-semibold px-4 mb-2">
            Categories...
          </Text>

          {isLoading ? (
            <View className="flex items-center justify-center">
              <CategorySkeleton count={12} />
            </View>
          ) : isError ? (
            <View className="items-center px-8 py-16">
              <Text className="text-center text-lg text-neutral-400">
                Could not load this category section. Please try again.
              </Text>
            </View>
          ) : filteredCategories.length === 0 ? (
            <View className="items-center px-8 py-16">
              <Ionicons
                name="search-outline"
                size={52}
                color="#737373"
              />

              <Text className="mt-4 text-center text-lg text-neutral-400">
                {search.trim()
                  ? `No categories found for "${search}".`
                  : 'No categories available.'}
              </Text>
            </View>
          ) : (
            <CategoryGrid
              categories={filteredCategories}
              columns={3}
              imageHeight={120}
              imageWidth={120}
              onPress={(category) => {
                handleNav(category)
              }}
              isLoading={isLoading}
            />
          )}
        </View>
      </GlobalScrollView>

      <BottomTab activeTab="market" />
    </SafeAreaView>
  );
}
