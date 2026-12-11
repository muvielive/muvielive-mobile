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
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

import { MovieRow } from '../../movie/components/MovieRow';
import BottomTab from '../../../components/ui/BottomTab';
import IconInput from '../../../components/form/IconInput';
import type { AuthStackParamList } from '../../../navigation/type';
import { useMovies, useRentMovie } from '../../movie/hooks';
import { MovieLibraryCard } from '../../movie/components/MovieLibraryCard';
import { MovieGrid } from '../../movie/components/MovieGrid';
import { Movie } from '../../movie/api/movie.types';
import { useToast } from '../../../components/ui/ToastProvider';
import { getApiErrorMessage } from '../../../lib/utils';
import { MovieGridList } from '../../movie/components/MovieGridList';
import { GlobalScrollView } from '../../../components/utils/GlobalScrollView';

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export function SearchScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();
  const [tab, setTab] = useState('search');
  const [search, setSearch] = useState('');
  const toast = useToast();
  const {
    movies,
    isLoading,
    isError,
  } = useMovies(1, 50, search ?? '');
  const rentMovie = useRentMovie(null);

  const handleRent = async (movie: Movie) => {
    try {
      await rentMovie.mutateAsync(movie.id);
      toast.success('Movie rented');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not rent movie'));
    }
  };


  const handleMoviePress = (movie: Movie) => {
    navigation.navigate('Movie', { movieId: movie.id });
  };

  return (
    <SafeAreaView className="flex-1 bg-black pt-8 px-2">
      {/* <GlobalScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      > */}
        <View className="mb-20">
          <View
            className="flex-row items-center justify-between mb-4"
            style={{
              paddingTop: insets.top + 5,
            }}
          >
            <Text className="text-white text-3xl font-bold">Search</Text>

            <TouchableOpacity
              className="h-12 w-12 items-center justify-center rounded-full bg-white/20"
              onPress={() => navigation.navigate("Settings")}
            >
              <Ionicons
                name="person"
                size={22}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
          <IconInput
            icon="mail-outline"
            placeholder="Muvie Live"
            autoCapitalize="none"
          />
          <View className="gap-1 pt-3 mb-20">
            <View className="flex-row flex-wrap py-16">
              <MovieGridList
                movies={movies}
                onMoviePress={handleMoviePress}
              />
            </View>
          </View>
        </View>
      {/* </GlobalScrollView> */}
      <BottomTab activeTab='search' />
    </SafeAreaView>
  );
}