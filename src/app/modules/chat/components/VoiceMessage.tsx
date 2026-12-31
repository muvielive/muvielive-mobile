
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import type { ChatReply } from '../api/chat.types';
import ReplyPreview from './ReplyPreview';

interface Props {
  isMine: boolean;
  time: string;
  duration: string;
  isPlaying?: boolean;
  progress?: number;
  replyTo?: ChatReply;
  onPlay?: () => void;
  onSeek?: (progress: number) => void;
}

const WAVEFORM = [
  12, 20, 30, 18, 35, 25, 42, 28, 19, 34,
  24, 40, 18, 29, 36, 22, 43, 30, 17, 26,
  38, 21, 33, 16, 28, 39, 24, 18, 32, 22,
  37, 27, 16, 30, 20, 35, 24, 14,
];

const SPEEDS = [1, 1.5, 2];

const VoiceMessage: React.FC<Props> = ({
  isMine,
  time,
  duration,
  isPlaying = false,
  progress = 0,
  replyTo,
  onPlay,
  onSeek,
}) => {
  const [speedIndex, setSpeedIndex] = useState(0);

  const playedBars = Math.floor(
    Math.max(0, Math.min(1, progress)) * WAVEFORM.length
  );

  const speed = SPEEDS[speedIndex];

  return (
    <View
      className={`rounded-[22px] p-3 ${
        isMine ? 'bg-[#EF233C]' : 'bg-[#383838]'
      }`}
    >
      {replyTo && (
        <ReplyPreview
          reply={replyTo}
          isMine={isMine}
        />
      )}

      <View className="flex-row items-center">

        <TouchableOpacity
          onPress={onPlay}
          className="w-9 h-11 items-center justify-center"
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={35}
            color="white"
          />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => onSeek?.(0.5)}
          className="flex-1 flex-row items-center justify-center ml-2"
        >
          {WAVEFORM.map((height, index) => (
            <View
              key={index}
              className={`w-[3px] rounded-full mx-[1px] ${
                index < playedBars
                  ? 'bg-[#1689FF]'
                  : 'bg-white/80'
              }`}
              style={{ height }}
            />
          ))}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            setSpeedIndex((prev) => (prev + 1) % SPEEDS.length)
          }
          className="w-12 h-9 rounded-full bg-black/80 items-center justify-center ml-2"
        >
          <Text className="text-white text-xs font-semibold">
            {speed}x
          </Text>
        </TouchableOpacity>

      </View>

      <View className="flex-row justify-between items-center mt-2 px-2">
        <Text className="text-white text-xs">
          {duration}
        </Text>

        <Text className="text-white text-xs">
          {time}
          {isMine && (
            <Text className="text-white text-sm">
              {'  '}✓✓
            </Text>
          )}
        </Text>
      </View>
    </View>
  );
};

export default VoiceMessage;
