import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import type { MessageMediaURLResponse, Messages } from '../api/chat.types';
import ReplyPreview from './ReplyPreview';
import VoiceMessage from './VoiceMessage';
import OwnerMessageBubble from './OwnerMessageBubble';
import ReceiverMessageBubble from './ReceiverMessageBubble';
import { convertFileSize, formatDynamicDate, formatMediaSize } from '../../../lib/utils';
import { DownloadMedia } from '../../../components/utils/DownloadMedia';
import ChatMediaViewer from './ChatMediaViewer';

interface Props {
  message: Messages;
  isMine?: boolean;
  showAvatar?: boolean;
  onReply?: (message: Messages) => void;
  onAudioPlay?: (message: Messages) => void;
}

const ChatMessage: React.FC<Props> = ({
  message,
  isMine = false,
  showAvatar = true,
  onReply,
  onAudioPlay,
}) => {
  const [mediaViewerVisible, setMediaViewerVisible] = useState(false);
  const [viewerMedias, setViewerMedias] = useState<MessageMediaURLResponse[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);

  const openMediaViewer = (medias: MessageMediaURLResponse[], index: number) => {
    setViewerMedias(medias);
    setViewerIndex(index);
    setMediaViewerVisible(true);
  };

  const avatar = (
    <Image
      source={
        message.user_avatar_url
          ? { uri: message.user_avatar_url }
          : require('../../../../../assets/icons/profile-avatar.jpg')
      }
      className="w-11 h-11 rounded-full bg-[#303030]"
    />
  );

  const mediaContent = (
    <View className="flex-row flex-wrap gap-2 mt-2">
      {message.medias?.slice(0, 4).map((media, index) => {
        const remaining = message.medias ? (message.medias.length - 4) : 0;
        const isLastVisible = index === 3;
        const showMore = isLastVisible && remaining > 0;

        return (
          <TouchableOpacity
            key={media.id}
            activeOpacity={0.9}
            onPress={() => openMediaViewer(message.medias ?? [], index)}
            className={`relative overflow-hidden rounded-xl ${message.medias && message.medias.length === 1
              ? 'w-56 h-52'
              : 'w-[48%] h-32'
              }`}
          >
            <Image
              source={{ uri: media.url }}
              className="w-full h-full"
              resizeMode="cover"
            />

            {/* Dim fourth image when more media exist */}
            {showMore && (
              <View className="absolute inset-0 bg-black/60 items-center justify-center">
                <Text className="text-white text-3xl font-bold">
                  +{remaining}
                </Text>
              </View>
            )}

            {/* Download and file size */}
            {!showMore && (
              <TouchableOpacity
                onPress={() => DownloadMedia(media)}
                className="absolute top-[35%] left-[20%] px-4 py-2 rounded-full flex-row items-center justify-center gap-2 bg-black/60">

                <Ionicons name="cloud-download-outline" size={18} color="white" />

                <Text className="text-white text-xs font-medium py-1">
                  {media.file_size
                    ? formatMediaSize(media.file_size)
                    : '0 kB'}
                </Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        );
      })}
      {message.content &&
        <Text className="text-white mt-1">{message.content}</Text>
      }
      <ChatMediaViewer
        visible={mediaViewerVisible}
        medias={viewerMedias}
        initialIndex={viewerIndex}
        onClose={() => setMediaViewerVisible(false)}
      />
    </View>
  );

  const messageContent = (
    <>
      {message.type === 'audio' ? (
        <VoiceMessage
          isMine={isMine}
          time={message.created_at}
          duration={message.duration || '0:00'}
          replyTo={message.reply_to_message}
          onPlay={() => onAudioPlay?.(message)}
        />
      ) : (
        <>
          {message.reply_to_message && (
            <ReplyPreview
              reply={message.reply_to_message}
              isMine={isMine}
            />
          )}

          {message.type === 'text' && (
            <Text className={`text-white text-[15px] ${isMine && message.content && message.content.length <= 35 ? 'leading-[18px]' : 'leading-[25px]'}`}>
              {message.content} {message.type}
            </Text>
          )}

          {message.type === 'image' &&
            message.medias && message.medias?.length > 0 ?
            mediaContent
            : null
          }
          {message.type === 'video' && (
            <View className="w-56 h-44 bg-black/50 rounded-xl items-center justify-center">
              <Ionicons
                name="play-circle"
                size={55}
                color="white"
              />
            </View>
          )}

          <View
            className={`flex-row justify-end items-center 
          ${message.content && message.content?.length > 35 ? 'mt-0.5' : message.content && message.content?.length < 35 && !isMine ? '-mt-1' : '-mt-5'}`}
          >
            {isMine &&
              <View className="w-50" />
            }
            <Text className="text-white/90 text-[11px]">
              {formatDynamicDate(message.created_at)}
            </Text>

            {isMine && (
              <Ionicons
                name={
                  message.local_status === 'failed'
                    ? 'alert-circle'
                    : message.local_status === 'sending'
                      ? 'checkmark'
                      : 'checkmark-done'
                }
                size={17}
                color={
                  message.local_status === 'failed'
                    ? '#FF7777'
                    : message.local_status === 'sending'
                      ? 'white'
                      : message.is_read
                        ? '#9BE7FF'
                        : 'white'
                }
                style={{ marginLeft: 5 }}
              />
            )}
          </View>
        </>
      )}
    </>
  );

  return (
    <View
      className={`w-full flex-row items-center mb-4 px-3 ${isMine ? 'justify-end' : 'justify-start'
        }`}
    >
      {/* Receiver avatar */}
      {!isMine && showAvatar && (
        <View
          className="mr-2 self-end"
          style={{
            // position: 'absolute',
            top: -19,
          }}
        >
          {avatar}
        </View>
      )}

      <View
        className={`max-w-[80%] ${isMine ? 'items-end' : 'items-start'
          }`}
      >
        {isMine ? (
          <OwnerMessageBubble
            onLongPress={() => onReply?.(message)}
            style={{
              minWidth: 260,
            }}
          >
            {messageContent}
          </OwnerMessageBubble>
        ) : (
          <ReceiverMessageBubble
            senderName={message.user_name}
            onLongPress={() => onReply?.(message)}
            style={{
              minWidth: 260,
            }}
          >
            {messageContent}
          </ReceiverMessageBubble>
        )}
      </View>

      {/* Owner avatar */}
      {isMine && showAvatar && (
        <View className="ml-2 self-end">
          {avatar}
        </View>
      )}
    </View>
  );
};

export default ChatMessage;