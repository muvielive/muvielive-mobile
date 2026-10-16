import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

import type { Movie } from '../api/movie.types';
import type { UserStackParamList } from '../../../navigation/type';

interface MovieMetaProps {
  movie: Movie;
}

export function MovieMeta({ movie }: MovieMetaProps) {
  const navigation = useNavigation<
    NativeStackNavigationProp<UserStackParamList, 'Movie'>
  >();
  const releaseYear = movie.details.release_date?.slice(0, 4);
  const runtime = movie.details.runtime_minutes;
  const ageRating = movie.details.age_rating;
  const overview = movie.description || movie.details.overview;
  const [expanded, setExpanded] = useState(false);

  return (
    <View className="flex-1 px-4 pt-4">

      <Text className="text-4xl font-monsura-black font-semibold text-white">
        {movie.title}
      </Text>

      <View className="mt-4 flex-row items-center">
          {releaseYear &&
            <>
            <Text className="text-white">
              {releaseYear}
            </Text>

            <Text className="mx-2 text-white">
               •
            </Text>
            </>
            }
             <Text className="text-white">
              {runtime ? `${runtime} min` : ''}
             </Text>

             <View className="bg-gray border border-white rounded-sm py-0.5 px-1 ml-2">
             <Text className="text-white text-[11px]">
              {ageRating}
             </Text>
             </View>
             <View>
             <Text className="text-white ml-3 text-md font-bold">
               250
             </Text>
             </View>
      </View>
        <View className="mt-5 flex-row gap-3">
          <Pressable
            className="h-14 flex-1 overflow-hidden rounded-lg"
            onPress={() => navigation.navigate('MovieStream', {movieId: movie.id})}
          >
            <LinearGradient
              colors={['#DD171E', '#FF323E']}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="play" size={24} color="#ffffff" />

              <Text className="ml-2 font-bold text-xl text-white">
                Play
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
        <View className="mt-2">
          <Text
            className="leading-6 text-white text-xl"
            numberOfLines={expanded ? undefined : 3}
          >
            {overview}
          </Text>

          <TouchableOpacity onPress={() => setExpanded(!expanded)}>
            <Text className="mt-1 text-primary text-base font-semibold">
              {expanded ? 'Show less' : 'Show more'}
            </Text>
          </TouchableOpacity>
        </View>
    </View>
  );
}