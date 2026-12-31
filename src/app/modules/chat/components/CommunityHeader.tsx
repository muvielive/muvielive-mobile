
import React from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import type { Community } from '../api/chat.types';

interface Props {
  community: Community;
  onBack: () => void;
  onMenu: () => void;
  onTopics: () => void;
}

const CommunityHeader: React.FC<Props> = ({
  community,
  onBack,
  onMenu,
  onTopics,
}) => {
  return (
    <View className="bg-black px-3 pt-2 pb-3">

      <ImageBackground
        source={{ uri: community.coverImage }}
        className="h-[220px] overflow-hidden rounded-xl"
        imageStyle={{ borderRadius: 12 }}
      >
        <View className="flex-row justify-between p-3">
          <TouchableOpacity onPress={onBack}>
            <Ionicons name="arrow-back" size={30} color="white" />
          </TouchableOpacity>

          <TouchableOpacity onPress={onMenu}>
            <Ionicons name="ellipsis-vertical" size={27} color="white" />
          </TouchableOpacity>
        </View>
      </ImageBackground>

      <View className="flex-row items-center justify-between mt-3">
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-white text-[23px] font-semibold">
              {community.name}
            </Text>

            <View className="w-3.5 h-3.5 rounded-full bg-green-500 ml-3" />
          </View>

          <Text className="text-white text-sm mt-0.5">
            Active Users {community.activeUsers}
          </Text>

          {!!community.latestActivity && (
            <Text className="text-green-400 text-sm mt-0.5">
              {community.latestActivity}
            </Text>
          )}
        </View>

        <TouchableOpacity
          onPress={onTopics}
          className="bg-[#242529] border border-white/30 rounded-2xl px-3 py-3 flex-row items-center"
        >
          <Ionicons
            name="expand-outline"
            size={25}
            color="white"
          />

          <Text className="text-white text-xs ml-2">
            Todays{"\n"}Topic
          </Text>
        </TouchableOpacity>
      </View>

    </View>
  );
};

export default CommunityHeader;
