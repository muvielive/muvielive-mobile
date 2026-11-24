import React from 'react';

import {
    View,
    Text,
  FlatList,
  TouchableOpacity
} from 'react-native';
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";

import { CastCard } from './CastCard';
import { MovieCast } from '../api/movie.types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserStackParamList } from '../../../navigation/type';

interface Props {
  casts?: MovieCast[] | undefined;
  isLoading?: boolean;
}
type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;
export function CastRow({ casts = [], isLoading=true }: Props) {
  const navigation = useNavigation<HomeNavigationProp>();

  return (
      <View className="mt-2">
      <TouchableOpacity
        className="flex-row items-center gap-2"
        onPress={() => navigation.navigate('Cast', {
            casts: casts,
        })}
      >
        <Text className="text-white text-3xl font-bold">Cast & Crew</Text>
        <Ionicons name="chevron-forward" size={28} color="#fff" />
      </TouchableOpacity>
    <FlatList
      horizontal
      data={casts.slice(0, 4)}
      keyExtractor={item =>
        item.id
      }
      renderItem={({item}) => (
        <CastCard cast={item}/>
      )}
      showsHorizontalScrollIndicator={
        false
      }
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 15,
        paddingBottom: 50,
      }}
      scrollEnabled={false}
    />
    </View>
  );
}