
import React, { useEffect, useState } from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import FavoritePlus from '../../../../../../assets/icons/favorite-plus.png';
import Box from '../../../../../../assets/icons/box-tag.png';

import BottomTab from '../../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import SearchInput from '../../../../components/form/SearchInput';
import AppActivityIndicator from '../../../../components/ui/AppActivityIndicator';

import { UserStackParamList } from '../../../../navigation/type';

import ListingGrid from '../../components/ListingGrid';
import { useListings, useSimilarListings } from '../../hooks';
import Pagination from '../../../../components/ui/Pagination';
import GradientButton from '../../../../components/ui/GradientButton';

type HomeNavigationProp =
  NativeStackNavigationProp<UserStackParamList>;

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE = 400;

export function ListingsScreen({
  route,
}: NativeStackScreenProps<UserStackParamList, 'MarketListings'>) {

  const { categoryId, similarListingId } = route.params;

  const navigation = useNavigation<HomeNavigationProp>();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [showFilters, setShowFilters] = useState(false);

  const [listingType, setListingType] = useState('');
  const [draftListingType, setDraftListingType] = useState('');
  const [listingId, setListingId] = useState(similarListingId);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, SEARCH_DEBOUNCE);

    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, listingType, categoryId]);

  const {
    listings,
    pagination,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    isRefetching,
  } = useListings({
    page,
    size: PAGE_SIZE,
    category_id: categoryId || undefined,
    listing_type: listingType || undefined,
    search: debouncedSearch || undefined,
    listing_id: listingId || undefined
  });

  const handleSearch = () => {
    setDebouncedSearch(search.trim());
  };


  const handleOpenFilters = () => {
    setDraftListingType(listingType);
    setShowFilters(!showFilters);
  };

  const handleApplyFilters = () => {
    setListingType(draftListingType.trim());
    setPage(1);
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setDraftListingType('');
    setListingType('');
    setPage(1);
    setShowFilters(false);
    setListingId('');
  };

  const handleNextPage = () => {
    if (page < pagination.pages && !isFetching) {
      setPage(previous => previous + 1);
    }
  };

  const handlePreviousPage = () => {
    if (page > 1 && !isFetching) {
      setPage(previous => previous - 1);
    }
  };

  const handleRefresh = () => {
    refetch();
  };

  return (
    <SafeAreaView className="flex-1 bg-black pt-12">

      <ScreenTopCenter
        title="Muvie Live Marketplace"
        rightIconName="ellipsis-horizontal"
        screen="market-listings"
      />

      {/* Search and Location */}
      <View className="flex-row items-center justify-between px-4 mb-4 gap-4">

        <SearchInput
          value={search}
          onChangeText={setSearch}
          onSearch={handleSearch}
          placeholder="Search items..."
          containerClassName="flex-1 mr-1 border border-white/80"
        />

        <TouchableOpacity
          className="flex-row items-center gap-1"
          activeOpacity={0.7}
        >
          <Ionicons
            name="location"
            size={20}
            color="#fff"
          />

          <Text className="text-white text-xl font-medium">
            Lagos
          </Text>
        </TouchableOpacity>

      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor="#EF233C"
            colors={['#EF233C']}
            progressBackgroundColor="#222"
          />
        }
      >

        <View className="flex-1 bg-black px-2 mb-32">

          {/* Category Title and Filter */}
          <View className="flex-row items-center justify-between mb-4 gap-2">
            <View className="w-1/2 flex self-center items-center justify-center">
              <GradientButton
                title={isRefetching ? 'Refreshing...' : 'Trending'}
                onPress={() => {
                  setListingId('');
                  refetch();
                }}
                disabled={isFetching}
                image={Box}
                iconPosition="right"
                className="w-full rounded-lg"
                textClassName="text-xl"
                size="sm"
              />
            </View>

            <TouchableOpacity
              className={`w-1/2 flex-row items-center justify-center py-2 rounded-lg gap-4 ${showFilters || listingType
                ? 'bg-red-600'
                : 'bg-neutral-800'
                }`}
              onPress={handleOpenFilters}
              activeOpacity={0.8}
            >
              <Text className="text-white text-xl font-bold">
                Saved
              </Text>

              <Image
                source={FavoritePlus}
                className="h-6 w-6"
                resizeMode="contain"
              />

            </TouchableOpacity>

          </View>

          {/* Filter Panel */}
          {showFilters && (
            <View className="bg-neutral-900 rounded-xl p-4 mx-2 mb-5">

              <View className="flex-row items-center justify-between mb-4">

                <Text className="text-white text-lg font-semibold">
                  Filter Listings
                </Text>

                <TouchableOpacity
                  onPress={() => setShowFilters(false)}
                >
                  <Ionicons
                    name="close"
                    size={24}
                    color="#fff"
                  />
                </TouchableOpacity>

              </View>

              {/* Listing Type */}
              <Text className="text-neutral-300 text-sm mb-2">
                Listing Type
              </Text>

              <TextInput
                value={draftListingType}
                onChangeText={setDraftListingType}
                placeholder="Enter listing type..."
                placeholderTextColor="#737373"
                autoCapitalize="none"
                className="bg-neutral-800 text-white rounded-lg px-4 py-3 border border-neutral-700"
              />

              <Text className="text-neutral-500 text-xs mt-2">
                Enter the listing type supported by your backend.
              </Text>

              {/* Filter Actions */}
              <View className="flex-row gap-3 mt-5">

                <TouchableOpacity
                  onPress={handleClearFilters}
                  className="flex-1 border border-neutral-600 rounded-lg py-3 items-center"
                >
                  <Text className="text-white font-medium">
                    Clear
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleApplyFilters}
                  className="flex-1 bg-red-600 rounded-lg py-3 items-center"
                >
                  <Text className="text-white font-semibold">
                    Apply Filters
                  </Text>
                </TouchableOpacity>

              </View>

            </View>
          )}

          {/* Active Filter */}
          {!!listingType && (
            <View className="flex-row items-center px-4 mb-4">

              <View className="flex-row items-center bg-red-600/20 rounded-full px-3 py-2 gap-2">

                <Text className="text-red-500 text-sm">
                  {listingType}
                </Text>

                <TouchableOpacity
                  onPress={() => {
                    setListingType('');
                    setDraftListingType('');
                  }}
                >
                  <Ionicons
                    name="close-circle"
                    size={17}
                    color="#EF233C"
                  />
                </TouchableOpacity>

              </View>

            </View>
          )}

          {/* Loading */}
          {isLoading ? (

            <AppActivityIndicator
              visible={isLoading}
              size="large"
              color="#EF233C"
              message="Loading listings..."
              fullScreen={true}
            />

          ) : isError ? (

            /* Error State */
            <View className="items-center px-8 py-16">

              <Ionicons
                name="cloud-offline-outline"
                size={52}
                color="#737373"
              />

              <Text className="text-center text-lg text-neutral-400 mt-4">
                Could not load listings.
              </Text>

              <Text className="text-center text-sm text-neutral-500 mt-2">
                {error instanceof Error
                  ? error.message
                  : 'Please check your connection and try again.'}
              </Text>

              <TouchableOpacity
                onPress={handleRefresh}
                className="bg-red-600 px-6 py-3 rounded-lg mt-5"
              >
                <Text className="text-white font-semibold">
                  Try Again
                </Text>
              </TouchableOpacity>

            </View>

          ) : listings.length === 0 ? (

            /* Empty State */
            <View className="items-center px-8 py-16">

              <Ionicons
                name="search-outline"
                size={52}
                color="#737373"
              />

              <Text className="mt-4 text-center text-lg text-neutral-400">
                {debouncedSearch
                  ? `No listings found for "${debouncedSearch}".`
                  : 'No listings available.'}
              </Text>

              <Text className="text-neutral-500 text-sm mt-2 text-center">
                Try changing your search or filters.
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setSearch('');
                  setDebouncedSearch('');
                  handleClearFilters();
                }}
                className={`mt-5 ${isRefetching ? 'opacity-0.5' : ''}`}
                disabled={isRefetching}
              >
                <Text className="text-red-500 font-semibold">
                  Clear Search and Filters
                </Text>
              </TouchableOpacity>

            </View>

          ) : (

            /* Listings Grid */
            <View>

              <ListingGrid
                listings={listings}
                columns={2}
                imageAspectRatio={0.86}
                showLocation={true}
                locationClass="text-white/70"
              />

              {/* Pagination Loading */}
              {isFetching && !isLoading && (
                <View className="items-center py-4">
                  <ActivityIndicator
                    size="small"
                    color="#EF233C"
                  />
                  <Text className="text-neutral-500 text-xs mt-2">
                    Updating listings...
                  </Text>
                </View>
              )}

              {/* {listings.length > PAGE_SIZE && */}
              <Pagination
                page={page}
                totalPages={pagination.pages}
                totalItems={pagination.total}
                pageSize={PAGE_SIZE}
                isFetching={isFetching}
                onPrevious={handlePreviousPage}
                onNext={handleNextPage}
              />
              {/* } */}
            </View>

          )}

        </View>

      </ScrollView>

      <BottomTab activeTab="market" />

    </SafeAreaView>
  );
}
