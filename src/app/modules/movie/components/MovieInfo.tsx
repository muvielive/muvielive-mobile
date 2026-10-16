import React from 'react';

import {
    View,
    Text,
  FlatList,
  TouchableOpacity
} from 'react-native';
import Ionicons from "react-native-vector-icons/Ionicons";


interface MovieMetaProps {
  movie: Movie;
}

export function MovieInfo({ movie }: MovieMetaProps) {
    const releaseYear = movie?.details?.release_date?.slice(0, 4);
    const originalLanguage = movie?.details?.original_language;
    const ageRating = movie?.details?.age_rating;
    const country = movie?.details?.country;
    const subtitle = movie?.details?.subtitle ?? '';
    const genre = movie?.details?.genre;

  return (
      <View className="gap-3">
          <View className="mx-4 flex-row items-center">
            <Text className="text-white text-3xl font-bold">Information</Text>
          </View>
          {releaseYear &&
          <View className="mx-4 gap-1 mt-2">
            <Text className="text-white text-xl font-bold">Released</Text>
            <Text className="text-white text-sm">{releaseYear}</Text>
          </View>
          }
          {ageRating &&
          <View className="mx-4 gap-1">
            <Text className="text-white text-xl font-bold">Rated</Text>
            <Text className="text-white text-sm">{ageRating}</Text>
          </View>
          }
          {genre &&
          <View className="mx-4 gap-1">
            <Text className="text-white text-xl font-bold">Genre</Text>
            <Text className="text-white text-sm">{genre}</Text>
          </View>
          }
          {country &&
          <View className="mx-4 gap-1">
            <Text className="text-white text-xl font-bold">Region of Origin</Text>
            <Text className="text-white text-sm">{country}</Text>
          </View>
          }

          <View className="mx-4 flex-row items-center">
            <Text className="text-white text-3xl font-bold">Language</Text>
          </View>
          {originalLanguage &&
          <View className="mx-4 gap-1">
            <Text className="text-white text-xl font-bold">Original Audio</Text>
            <Text className="text-white text-sm">{originalLanguage}</Text>
          </View>
          }
          {subtitle &&
          <View className="mx-4 gap-1">
            <Text className="text-white text-xl font-bold">Subtitle</Text>
            <Text className="text-white text-sm">English</Text>
          </View>
          }
    </View>
  );
}