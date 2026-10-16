import React from 'react';

import {
  View,
  Text,
  FlatList,
} from 'react-native';

import { MovieCard } from './MovieCard';
import { getMediaUrl } from '../../../lib/utils';
import { Movie } from '../api/movie.types';

interface Props {
  title: string;
  movies?: Movie[];
  isLoading?: boolean;
}


export function MovieRow({ movies = [], title='', isLoading=true }: Props) {
  return (
    <View className="mt-8">
      {title &&
      <View
        className="
          mb-4
          flex-row
          items-center
          px-4
        "
      >
        <Text
          className="
            text-4xl
            font-sf-pro
            text-white
          "
        >
          {title}
        </Text>

        <Text
          className="
            ml-2
            text-4xl
            text-white
          "
        >
          ›
        </Text>
      </View>
      }
      <FlatList
        horizontal
        data={movies}
        keyExtractor={item => item.id}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <MovieCard movieId={item.id} mediaUrl={getMediaUrl(item.id, "thumbnail")} />
        )}
      />
    </View>
  );
}