
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  Image,
  Modal,
  FlatList,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';
import Video from 'react-native-video';

import { DownloadMedia } from '../../../components/utils/DownloadMedia';

const { width, height } = Dimensions.get('window');

export type Media = {
  id: string;
  url: string;
  mime_type?: string;
  file_size?: number;
  original_name?: string;
};

type Props = {
  visible: boolean;
  medias: Media[];
  initialIndex: number;
  onClose: () => void;
};

const ChatMediaViewer = ({
  visible,
  medias,
  initialIndex,
  onClose,
}: Props) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const flatListRef = useRef<FlatList<Media>>(null);

  useEffect(() => {
    if (visible) {
      setCurrentIndex(initialIndex);
    }
  }, [visible, initialIndex]);

  const handleScroll = (event: any) => {
    const index = Math.round(
      event.nativeEvent.contentOffset.x / width
    );

    setCurrentIndex(index);
  };

  const formatSize = (size?: number) => {
    if (!size) return '0 KB';

    if (size >= 1024 * 1024) {
      return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    }

    return `${(size / 1024).toFixed(0)} KB`;
  };

  const renderMedia = ({ item, index }: { item: Media; index: number }) => {
    const isVideo = item.mime_type?.startsWith('video/');

    return (
      <View
        style={{
          width,
          height,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#000',
        }}
      >
        {isVideo ? (
          <Video
            source={{ uri: item.url }}
            style={{ width, height: height * 0.75 }}
            resizeMode="contain"
            controls
            paused={!visible || currentIndex !== index}
            repeat
          />
        ) : (
          <Image
            source={{ uri: item.url }}
            style={{ width, height: height * 0.8 }}
            resizeMode="contain"
          />
        )}
      </View>
    );
  };

  if (!medias.length) return null;

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <StatusBar hidden />

      <View className="flex-1 bg-black">

        {/* Header */}
        <View className="absolute top-0 left-0 right-0 z-20 flex-row items-center justify-between px-5 pt-12 pb-4">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={30} color="white" />
          </TouchableOpacity>

          <Text className="text-white text-base font-semibold">
            {currentIndex + 1} of {medias.length}
          </Text>

          <TouchableOpacity
            onPress={() => DownloadMedia(medias[currentIndex])}
          >
            <Ionicons name="download-outline" size={25} color="white" />
          </TouchableOpacity>
        </View>

        {/* Media viewer */}
        {visible && (
          <FlatList
            ref={flatListRef}
            data={medias}
            keyExtractor={(item) => item.id}
            renderItem={renderMedia}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={initialIndex}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            onMomentumScrollEnd={handleScroll}
            initialNumToRender={1}
            windowSize={3}
            removeClippedSubviews
          />
        )}

        {/* Footer */}
        <View className="absolute bottom-0 left-0 right-0 z-20 px-5 pb-8 pt-4 flex-row items-center justify-between">
          <View>
            <Text className="text-white text-sm">
              {medias[currentIndex]?.original_name || 'Media'}
            </Text>

            <Text className="text-gray-400 text-xs mt-1">
              {formatSize(medias[currentIndex]?.file_size)}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => DownloadMedia(medias[currentIndex])}
            className="p-3 rounded-full bg-white/10"
          >
            <Ionicons name="download-outline" size={23} color="white" />
          </TouchableOpacity>
        </View>

      </View>
    </Modal>
  );
};

export default ChatMediaViewer;
