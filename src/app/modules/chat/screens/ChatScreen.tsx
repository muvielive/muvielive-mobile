
import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';

import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  TouchableOpacity,
  ScrollViewInstance,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

import ChatBackground from '../components/ChatBackground';
import ChatHeader from '../components/ChatHeader';
import CommunityHeader from '../components/CommunityHeader';
import ChatMessage from '../components/ChatMessage';
import ChatComposer from '../components/ChatComposer';
import DateSeparator from '../components/DateSeparator';

import type {
  Messages,
  ChatUser,
  Community,
} from '../api/chat.types';

interface Props {
  user: ChatUser;
  messages: Messages[];
  community?: Community;
  onBack: () => void;
  onSendMessage: (text: string) => void;
  onMenu: () => void;
  onAttachment: () => void;
  onRecord: () => void;
}

import { GlobalScrollView } from '../../../components/utils/GlobalScrollView';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserStackParamList } from '../../../navigation/type';
import { useMessages, useSendMessage } from '../hooks';
import { useAuthStore } from '../../auth/store/auth.store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { getApiErrorMessage2 } from '../../../lib/utils';
import ChatTopCard from '../components/ChatTopCard';
import ChatListingCard from '../components/ChatListingCard';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import { ReportUserModal } from '../../user/components/ReportUserModal';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;
const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE = 400;

export function ChatScreen({
  route,
}: NativeStackScreenProps<UserStackParamList, 'ChatMessage'>) {
  const navigation = useNavigation<HomeNavigationProp>();
  const {
    chatId: routeChatId,
    userName,
    type
  } = route.params;
  const insets = useSafeAreaInsets();
  const auth = useAuthStore(state => state.user);
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const {
    messages,
    chat,
    pagination,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    isRefetching,
  } = useMessages(routeChatId, {
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
  });
  const [optimisticMessages, setOptimisticMessages] = useState<Messages[]>([]);
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const shouldScrollToBottom = useRef(false);
  const sendMessage = useSendMessage()
  const community = null
  const listing = chat && chat.listing && chat.listing
  const [visible, setVisible] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [userId, setUserId] = useState('');

  const scrollToBottom = useCallback((animated = true) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollViewRef.current?.scrollToEnd({ animated });
      });
    });
  }, []);

  const [replyingTo, setReplyingTo] =
    useState<Messages | null>(null);

  const [recording, setRecording] = useState(false);

  const handleReply = (message: Messages) => {
    setReplyingTo(message);
  };

  const handleSend = async (text: string) => {
    const content = text.trim();

    if (!content || !auth?.id) return;

    const tempId = `temp-${Date.now()}`;

    const optimisticMessage = {
      id: tempId,
      sender_id: auth.id,
      content,
      type: 'text',
      created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
      is_read: false,
      local_status: 'sending',
    } as Messages;

    // Request scrolling after the new message renders.
    shouldScrollToBottom.current = true;

    setOptimisticMessages(previous => [
      ...previous,
      optimisticMessage,
    ]);

    setReplyingTo(null);

    try {
      const savedMessage = await sendMessage.mutateAsync({
        chatId: routeChatId,
        content,
        type: 'text',
      });

      setOptimisticMessages(previous =>
        previous.map(message =>
          message.id === tempId
            ? { ...savedMessage, local_status: 'sent' }
            : message
        )
      );
    } catch (error) {
      setOptimisticMessages(previous =>
        previous.map(message =>
          message.id === tempId
            ? { ...message, local_status: 'failed' }
            : message
        )
      );

      console.log(
        getApiErrorMessage2(error, 'Please try again in a moment.')
      );
    }
  };

  const displayMessages = useMemo(() => {
    const serverIds = new Set(
      messages.map(message => String(message.id))
    );

    const pendingMessages = optimisticMessages.filter(
      message => !serverIds.has(String(message.id))
    );

    return [...messages, ...pendingMessages].sort(
      (a, b) =>
        new Date(a.created_at).getTime() -
        new Date(b.created_at).getTime()
    );
  }, [messages, optimisticMessages]);

  const previousMessageCount = useRef(displayMessages.length);

  useEffect(() => {
    if (displayMessages.length > previousMessageCount.current) {
      scrollToBottom(true);
    }

    previousMessageCount.current = displayMessages.length;
  }, [displayMessages.length, scrollToBottom]);

  const handleAudioPlay = (message: Messages) => {
    // Connect your audio playback service here.
    console.log('Play audio:', message.audio_url);
  };

  const groupedMessages: {
    date: string;
    messages: Messages[];
  }[] = [];

  displayMessages.forEach((message) => {
    const date = message.created_at.split(/[ T]/)[0];

    const lastGroup =
      groupedMessages[groupedMessages.length - 1];

    if (!lastGroup || lastGroup.date !== date) {
      groupedMessages.push({
        date,
        messages: [message],
      });
    } else {
      lastGroup.messages.push(message);
    }
  });

  const onMenu = () => {

  }

  const onAttachment = () => {

  }

  const onRecord = () => {

  }

  const isSeller = auth?.id === listing?.user_id

  return (
    <View className="flex-1 bg-black">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >

        {community ? (
          <CommunityHeader
            community={community}
            onBack={() => navigation.goBack()}
            onMenu={onMenu}
            onTopics={onMenu}
          />
        ) : (
          <ChatHeader
            userName={chat?.user_name ?? ''}
            userAvatarUrl={chat?.user_avatar_url ?? ''}
            onBack={() => navigation.goBack()}
            onMenu={onMenu}
            OnlineStatus={chat?.online_status}
            screen="chat-messages"
          />
        )}

        <ChatBackground>
          {chat && auth && listing &&
            <ChatTopCard
              chat={chat}
              auth={auth}
              onSeeDetails={() => navigation.navigate('MarketListing', { listing: listing })}
              onMoreOptions={() => setVisible(true)}
              visible={visible}
            />
          }
          <GlobalScrollView
            ref={scrollViewRef}
            contentContainerStyle={{
              paddingTop: 12,
              paddingBottom: 20,
            }}
            keyboardShouldPersistTaps="handled"
          >
            {chat && auth && listing &&
              <ChatListingCard
                chat={chat}
                auth={auth}
                onViewProfile={() => isSeller ?
                  {} :
                  navigation.navigate('MarketSeller', {
                    sellerId: listing.user_id,
                  })
                }
              />
            }
            {groupedMessages.length > 0 && groupedMessages.map((group, groupIndex) => (
              <View key={`${group.date}-${groupIndex}`}>

                <DateSeparator date={group.date} />

                {group.messages.map((message, index) => {
                  const previous = group.messages[index - 1];

                  const showAvatar =
                    message.sender_id !== auth?.id
                  // &&
                  // (!previous ||
                  //   previous.sender_id !== message.sender_id);

                  return (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      showAvatar={showAvatar}
                      onReply={handleReply}
                      onAudioPlay={handleAudioPlay}
                      isMine={message.sender_id === auth?.id}
                    />
                  );
                })}

              </View>
            ))}

            {displayMessages.length === 0 && (
              <View className="flex-1 items-center justify-center py-20">
                <Ionicons
                  name="chatbubbles-outline"
                  size={55}
                  color="#666"
                />

                <Text className="text-white/70 mt-3 text-base">
                  Start a conversation
                </Text>
              </View>
            )}
          </GlobalScrollView>
        </ChatBackground>

        <ChatComposer
          onSend={handleSend}
          onViewProfile={() => isSeller ?
            {} :
            navigation.navigate('MarketSeller', {
              sellerId: listing?.user_id ?? '',
            })
          }
          onEmoji={() => { }}
          onAttachment={onAttachment}
          onRecord={() => {
            setRecording(true);
            onRecord();
          }}
          onStopRecording={() => setRecording(false)}
          recording={recording}
          replyingTo={""}
          onCancelReply={() => setReplyingTo(null)}
          bottomInset={insets.bottom}
        />

      </KeyboardAvoidingView>
      <BottomSheetModal
        visible={visible}
        onClose={() => {
          setVisible(false);
        }}
        height="30%"
        backgroundColor="#282626"
        topRadius={36}
      >
        {isSeller ?
          <View className="flex-1 items-start gap-5 px-6 mt-4">
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => { }}
            >
              <Text className="text-white/80 text-lg font-medium">Mark item as sold</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => { }}
            >
              <Text className="text-white/80 text-lg font-medium">View item details</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => { }}
            >
              <Text className="text-white/80 text-lg font-medium">Report buyer</Text>
            </TouchableOpacity>
          </View>
          :
          <View className="flex-1 items-start gap-5 px-6 mt-4">
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => {
                navigation.navigate('MarketSellerReviews', {
                  sellerId: listing?.user_id ?? '',
                  sellerName: chat?.receiver?.name ?? ''
                })
              }}
            >
              <Text className="text-white/80 text-lg font-medium">Drop review & rate seller</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => {
                navigation.navigate('MarketListings', {
                  similarListingId: listing?.id,
                });
              }}
            >
              <Text className="text-white/80 text-lg font-medium">View similar items</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => {
                navigation.navigate('MarketSeller', {
                  sellerId: listing?.user_id ?? '',
                })
              }}
            >
              <Text className="text-white/80 text-lg font-medium">View seller's other items</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => {
                setUserId(listing?.user_id ?? '')
                setIsReporting(true);
                // setVisible(false)
              }}
            >
              <Text className="text-white/80 text-lg font-medium">Report seller</Text>
            </TouchableOpacity>
          </View>
        }
      </BottomSheetModal>
      <ReportUserModal
        visible={isReporting}
        setVisible={setIsReporting}
        userId={userId}
      />
    </View>
  );
};

export default ChatScreen;
