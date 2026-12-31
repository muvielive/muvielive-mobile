
import React from 'react';
import { View, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import type { ChatReply } from '../api/chat.types';

interface Props {
  reply: ChatReply;
  isMine: boolean;
  onPress?: () => void;
}

const ReplyPreview: React.FC<Props> = ({
  reply,
  isMine,
  onPress,
}) => {
  return (
    <View
      className={`rounded-2xl overflow-hidden mb-2 ${
        isMine ? 'bg-black' : 'bg-black'
      }`}
    >
      <View
        className={`px-3 py-1.5 flex-row items-center ${
          isMine ? 'bg-[#E91E35]' : 'bg-[#484848]'
        }`}
      >
        <Ionicons
          name="return-up-back"
          size={17}
          color="white"
        />

        <Text className="text-white text-xs font-medium ml-2">
          You replied to {reply.senderName}
        </Text>
      </View>

      <View className="px-3 py-2.5 flex-row items-center">
        {reply.type === 'audio' ? (
          <>
            <Ionicons
              name="mic-outline"
              size={19}
              color="white"
            />
            <Text className="text-white text-sm ml-2">
              Voice message ({reply.duration || '0:00'})
            </Text>
          </>
        ) : (
          <Text
            className="text-white text-sm"
            numberOfLines={2}
          >
            {reply.content}
          </Text>
        )}
      </View>
    </View>
  );
};

export default ReplyPreview;
