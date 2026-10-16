import React from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets }
from 'react-native-safe-area-context';
import Ionicons from "react-native-vector-icons/Ionicons";

import { VideoPlayer } from '../components/VideoPlayer';
import { MovieMeta } from '../components/MovieMeta';
import { ActionButtons } from '../components/ActionButtons';
import { CastRow } from '../components/CastRow';
import { MovieInfo } from '../components/MovieInfo';
import { useMovie } from '../../movie/hooks';
import type { UserStackParamList } from '../../../navigation/type';

export function MovieScreen({
  route,
}: NativeStackScreenProps<UserStackParamList, 'Movie'>) {
  const insets = useSafeAreaInsets();
  const { movieId } = route.params;

  const {
    data: movie,
    isLoading,
    isError,
  } = useMovie(movieId);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-black">
        <Text className="text-white">Loading...</Text>
      </SafeAreaView>
    );
  }

  if (isError || !movie) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-black">
        <Text className="text-white">Movie not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="mb-20"
          style={{
            paddingTop: insets.top + 50,
          }}
        >
          <VideoPlayer movie={movie} />

          <MovieMeta movie={movie} />

          <ActionButtons movie={movie} />
          {movie.casts.length > 0 &&
          <CastRow casts={movie.casts} />
          }

          <MovieInfo movie={movie} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}