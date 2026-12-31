
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Pressable,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTypingIndicator } from '../hooks/useTypingIndicator';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import { AppStackParamList } from '../../../navigation/type';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { SupportModal } from '../../../components/ui/SupportModal';
import ChatAttachmentPicker from './ChatAttachmentPicker';

type HomeNavigationProp = NativeStackNavigationProp<AppStackParamList>;

interface Props {
  onSend: (text: string) => void;
  onEmoji: () => void;
  onRecord: () => void;
  onViewProfile: () => void;
  onStopRecording?: () => void;
  recording?: boolean;
  replyingTo?: string;
  onCancelReply?: () => void;
  bottomInset?: number;
  roomId?: string;
}

const ChatComposer: React.FC<Props> = ({
  onSend,
  onEmoji,
  onRecord,
  onStopRecording,
  onViewProfile,
  recording = false,
  replyingTo,
  onCancelReply,
  bottomInset = 12,
  roomId
}) => {
  const [message, setMessage] = useState('');
  const [openMenu, setOpenMenu] = useState(false);
  const [openAttachment, setOpenAttachment] = useState(false);
  const navigation = useNavigation<HomeNavigationProp>();
  const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);
  const {
    onTyping,
    stopTyping,
  } = useTypingIndicator({
    roomId,
  });

  const handleChange = (value: string) => {

    setMessage(value);

    if (value.trim().length > 0) {
      onTyping();
    } else {
      stopTyping();
    }
  };

  const handleSend = () => {
    const text = message.trim();
    stopTyping();
    if (!text) return;

    onSend(text);
    setMessage('');
  };

  const handleOpenAttachment = () => {
    setOpenAttachment(!openAttachment);

  }

  return (
    <View
      className="bg-black px-3 pt-2"
      style={{ paddingBottom: bottomInset }}
    >

      {replyingTo && (
        <View className="flex-row items-center justify-between bg-[#292929] rounded-t-xl px-3 py-2">
          <View className="flex-row items-center flex-1">
            <Ionicons
              name="return-up-back"
              color="#EF233C"
              size={19}
            />
            <Text
              className="text-white text-sm ml-2 flex-1"
              numberOfLines={1}
            >
              Replying to {replyingTo}
            </Text>
          </View>

          <TouchableOpacity onPress={onCancelReply}>
            <Ionicons name="close" color="white" size={22} />
          </TouchableOpacity>
        </View>
      )}

      <View className="min-h-[52px] max-h-[120px] rounded-full bg-[#303030] flex-row items-center px-2">

        <TouchableOpacity
          onPress={() => setOpenMenu(true)}
          className="h-10 px-3 rounded-full bg-primary flex-row items-center justify-center"
        >
          {openMenu ?
            <Ionicons name="close" size={16} color="white" />
            :
            <Ionicons name="menu" size={16} color="white" />
          }

          <Text className="text-white text-xs font-semibold ml-1">
            Menu
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onEmoji}
          className="w-14 items-center justify-center"
        >
          <Ionicons
            name="happy-outline"
            size={28}
            color="white"
          />
        </TouchableOpacity>

        <TextInput
          value={message}
          onChangeText={handleChange}
          onBlur={stopTyping}
          placeholder="Message"
          placeholderTextColor="#999999"
          multiline
          className="flex-1 text-white text-[17px] py-2"
        />

        <TouchableOpacity
          onPress={() => handleOpenAttachment()}
          className="w-12 items-center justify-center mr-1"
        >
          <Ionicons
            name="attach"
            size={30}
            color="white"
          />
        </TouchableOpacity>

        {message.trim().length > 0 ?
          <TouchableOpacity
            onPress={handleSend}
            className="w-16 h-16 rounded-full bg-primary items-center justify-center"
          >
            <Ionicons
              name="send"
              size={16}
              color="white"
            />
          </TouchableOpacity>
          :
          <TouchableOpacity
            onPress={
              recording ? onStopRecording : onRecord
            }
            className="w-12 h-12 rounded-full bg-primary items-center justify-center"
          >
            <Ionicons
              name={recording ? 'stop' : 'mic'}
              size={24}
              color="white"
            />
          </TouchableOpacity>
        }
        <BottomSheetModal
          visible={openMenu}
          onClose={() => {
            setOpenMenu(false);
          }}
          height="25%"
          backgroundColor="#282626"
          topRadius={36}
          spaceDown={50}
          showCloseButton={false}
        >
          <View className="flex-1 items-start gap-5 px-6 mt-8">
            <TouchableOpacity
              className="flex-row items-center"
              onPress={onViewProfile}
            >
              <Text className="text-white/80 text-lg font-medium">Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => { }}
            >
              <Text className="text-white/80 text-lg font-medium">Join Group</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => {
                navigation.navigate('MarketListings', {});
              }}
            >
              <Text className="text-white/80 text-lg font-medium">Marketplace</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => {
                setIsSubmittingSupport(true);
              }}
            >
              <Text className="text-white/80 text-lg font-medium">Support</Text>
            </TouchableOpacity>
          </View>
        </BottomSheetModal>
        <ChatAttachmentPicker
          visible={openAttachment}
          setVisible={handleOpenAttachment}
        />
        <SupportModal
          visible={isSubmittingSupport}
          setVisible={setIsSubmittingSupport}
        />
      </View>
    </View>
  );
};

export default ChatComposer;
