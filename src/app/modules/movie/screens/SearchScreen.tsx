import React, {
  useEffect,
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
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

import BottomTab from '../../../components/ui/BottomTab';
import type { AuthStackParamList } from '../../../navigation/type';
import { useMovies, useRentMovie } from '../hooks';
import { MovieGrid } from '../components/MovieGrid';
import { Movie } from '../api/movie.types';
import { useToast } from '../../../components/ui/ToastProvider';
import { GlobalScrollView } from '../../../components/utils/GlobalScrollView';
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';
import SearchInput from '../../../components/form/SearchInput';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;
const SEARCH_DEBOUNCE = 400;

export function SearchScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();
  const [tab, setTab] = useState('search');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const toast = useToast();
  const {
    movies,
    isLoading,
    isError,
    error,
    isFetching,
    isRefetching,
    refetch,
  } = useMovies(1, 50, search ?? '');
  const rentMovie = useRentMovie(null);


  const handleMoviePress = (movie: Movie) => {
    navigation.navigate('Movie', { movieId: movie.id });
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, SEARCH_DEBOUNCE);

    return () => clearTimeout(timeout);
  }, [search]);

  const handleSearch = () => {
    setDebouncedSearch(search.trim());
  };

  const handleRefresh = () => {
    refetch();
  };

  return (
    <SafeAreaView className="flex-1 bg-black pt-12 px-2">
      <ScreenTopCenter title="Search" textPosition='left' />
      <SearchInput
        value={search}
        onChangeText={setSearch}
        onSearch={handleSearch}
        placeholder="Search items..."
        containerClassName="flex w-[85%] mx-2 border border-white/80 h-14 mt-3"
      />
      <GlobalScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 bg-black px-2 mb-24 mt-6">

          {/* Loading */}
          {isLoading ? (

            <AppActivityIndicator
              visible={isLoading}
              size="large"
              color="#EF233C"
              message="Loading movies..."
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
                Could not load movies.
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

          ) : movies.length === 0 ? (

            /* Empty State */
            <View className="items-center px-8 py-16">

              <Ionicons
                name="search-outline"
                size={52}
                color="#737373"
              />

              <Text className="mt-4 text-center text-lg text-neutral-400">
                {debouncedSearch
                  ? `No movies found for "${debouncedSearch}".`
                  : 'No movies available.'}
              </Text>

              <Text className="text-neutral-500 text-sm mt-2 text-center">
                Try changing your search or filters.
              </Text>

              <TouchableOpacity
                onPress={() => {
                  setSearch('');
                  setDebouncedSearch('');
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

              <MovieGrid
                movies={movies}
                onMoviePress={handleMoviePress}
              />

              {/* Pagination Loading */}
              {isFetching && !isLoading && (
                <View className="items-center py-4">
                  <ActivityIndicator
                    size="small"
                    color="#EF233C"
                  />
                  <Text className="text-neutral-500 text-xs mt-2">
                    Updating movies...
                  </Text>
                </View>
              )}


            </View>

          )}

        </View>

      </GlobalScrollView>

      <BottomTab activeTab='search' />
    </SafeAreaView>
  );
}