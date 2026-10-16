import React from 'react';

import {
  View,
  Image,
  Text,
  Alert,
} from 'react-native';

import type { MovieCast } from '../api/movie.types';

interface Props {
  cast: MovieCast;
}

export function CastCard({ cast }: Props) {

  return (
    <View className="flex mx-1 w-[90px] items-center justify-center">
        <View className="h-24 w-24">
            <Image
              source={{
                uri:
                  'https://picsum.photos/200/200',
              }}
              className="h-full w-full rounded-full"
            />
        </View>
        <View className="flex px-2 items-center justify-center w-[110px]">
            <Text className="flex items-center justify-center text-sm font-bold text-white mx-1">
             {cast.value}
            </Text>
            <Text className="text-[11px] font-bold text-white">
              {cast.role_name}
            </Text>
        </View>
    </View>
  );
}