import React from 'react';

import {
  View,
  Image,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useNavigation } from "@react-navigation/native";

import { useAuthStore } from '../../auth/store/auth.store';
import type { AppStackParamList } from '../../../navigation/type';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

interface Props {
  movieId: string;
  mediaUrl?: string | null;
}
type HomeNavigationProp = NativeStackNavigationProp<AppStackParamList>;
export function MovieCard({ movieId, mediaUrl } : Props) {
    const authenticated = useAuthStore(state => state.authenticated);
    const navigation = useNavigation<HomeNavigationProp>();
    function handleMovieNav() {
        if(authenticated) {
            navigation.navigate("Movie", {movieId});
        } else {
            navigation.navigate('Login')
        }
    }
  return (
    <TouchableOpacity
      className="
        mx-2
        h-56
        w-36
        overflow-hidden
        rounded-3xl
      "
      onPress={handleMovieNav}
    >
      <Image
        source={{
          uri: mediaUrl || 'https://picsum.photos/300/450',
        }}
        className="h-full w-full"
      />
    </TouchableOpacity>
  );
}