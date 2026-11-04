import React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
} from 'react-native';

import Video from 'react-native-video';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useVideo } from '../hooks';
import { Movie } from '../api/movie.types';
import type { UserStackParamList } from '../../../navigation/type';
import { getMediaUrl } from '../../../lib/utils';

type VideoPlayerNavigationProp = NativeStackNavigationProp<UserStackParamList>;

interface Props {
  movie: Movie
}

export function VideoPlayer({ movie }: Props) {
  const [paused, setPaused] = React.useState(false);
  const navigation = useNavigation<VideoPlayerNavigationProp>();
  const {
    data: video,
    isLoading,
    isError,
  } = useVideo(movie.id, 'trailer');

  const posterUri = getMediaUrl(movie?.id, "poster") ||
    getMediaUrl(movie?.id, "thumbnail");

  return (
    <View className="relative h-80 w-full bg-gray-900">
      <Video
        source={{ uri: video?.url }}
        style={{
          width: '100%',
          height: '100%',
        }}
        // controls={true}
        resizeMode="cover"
        repeat={false}
        paused={paused}
        poster={{
          source: { uri: posterUri ? posterUri : '' },
          resizeMode: 'cover'
        }}
      />

      <TouchableOpacity
        className="absolute left-4 top-2 h-10 w-10 items-center justify-center rounded-full bg-black/50"
        onPress={() => navigation.goBack()}
      >
        <Ionicons
          name="chevron-back"
          size={26}
          color="#fff"
        />
      </TouchableOpacity>

      <TouchableOpacity
        className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-8 -translate-y-8 items-center justify-center rounded-full bg-black/60"
        onPress={() => setPaused(prev => !prev)}
      >

        <Ionicons
          name={paused ? 'play' : 'pause'}
          size={32}
          color="#fff"
        />
      </TouchableOpacity>

      <TouchableOpacity
        className="absolute right-8 bottom-2 h-10 w-10 items-center justify-center rounded-full bg-black/50"
      >
        <Ionicons
          name="arrow-redo-outline"
          size={28}
          color="#fff"
        />
      </TouchableOpacity>
    </View>
  );
}