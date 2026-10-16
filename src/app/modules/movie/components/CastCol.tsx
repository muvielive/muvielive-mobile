import React from 'react';

import {
    View,
    Text,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute } from "@react-navigation/native";

import { Divider } from '../../../components/utils/Divider';

import { capWords, getCastImageUrl } from '../../../lib/utils';

const DATA = [1,2,3,4];

export function CastCol() {
  const navigation = useNavigation<HomeNavigationProp>();
  const route = useRoute();
  const { casts } = route.params;

  return (
    <View>
        <Text className="text-white text-2xl font-bold mx-8">Casts</Text>
        <FlatList
          vertical
          data={casts}
          keyExtractor={item =>
            item.id
          }
          renderItem={({item}) => (
            <CastCard cast={item} />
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

function CastCard({ cast }) {
  return (
      <>
        <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center justify-between gap-3">
                <View className="h-20 w-20">
                    <Image
                      source={{
                        uri: getCastImageUrl(cast.id) || 'https://picsum.photos/300/450',
                      }}
                      className="h-full w-full rounded-full"
                    />
                </View>
                <View>
                    <Text className="text-lg font-bold text-white">
                     {cast.value}
                    </Text>
                    <Text className="text-[12px] font-bold text-white">
                      {cast.role_name}
                    </Text>
                </View>
            </View>
            <View>
                  <Text className="text-white">{capWords(cast.key)}</Text>
            </View>
        </View>
        <Divider />
       </>
  );
}