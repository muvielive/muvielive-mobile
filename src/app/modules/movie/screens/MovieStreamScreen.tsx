import React, { useState } from 'react';

import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets }
from 'react-native-safe-area-context';
import Ionicons from "react-native-vector-icons/Ionicons";

import { StreamPlayer } from '../components/StreamPlayer';
import { MovieMeta } from '../components/MovieMeta';
import { ActionButtons } from '../components/ActionButtons';
import { EpisodeTabs } from '../components/EpisodeTabs';
import { CastRow } from '../components/CastRow';
import { MovieInfo } from '../components/MovieInfo';
import { useMovie } from '../hooks';
import type { UserStackParamList } from '../../../navigation/type';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';

type HomeNavigationProp = NativeStackNavigationProp<
  UserStackParamList,
  'MovieStream'
>;

export function MovieStreamScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();
  const route = useRoute<RouteProp<UserStackParamList, 'MovieStream'>>();
  const { movieId } = route.params;
  const [showHeader, setShowHeader] = useState(true);

  // Callback function that accepts data from the child
  const handleShowHeader = (headerVisible: boolean) => {
    setShowHeader(headerVisible);
  };
  const {
      data: movie,
      isLoading,
      isError,
  } = useMovie(movieId);

  if(isLoading){
    return (
      <AppActivityIndicator />
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 80,
        }}
      >
        <View>
          {showHeader && 
          <View
            className="flex-row items-center mb-4"
            style={{
              paddingTop: insets.top + 5,
            }}
          >
            <TouchableOpacity
              className="h-12 w-12 items-center justify-center"
              onPress={() => navigation.goBack()}
            >
              <Ionicons
                name="chevron-back"
                size={26}
                color="#fff"
              />
            </TouchableOpacity>
            <Text className="text-white text-3xl font-monsura-black font-bold left-1/4">{movie?.title}</Text>
          </View>
          }

          {/* Centered 16:9 video */}
          <StreamPlayer movie={movie} onShowHeader={handleShowHeader} />

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}