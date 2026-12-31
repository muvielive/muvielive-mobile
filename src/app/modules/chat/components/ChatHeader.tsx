
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Pressable,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import type { ChatUser } from '../api/chat.types';
import { OnlineStatus } from '../../auth/api/auth.types';
import { useRoomEvents } from '../hooks';
import { useAuthStore } from '../../auth/store/auth.store';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../../../navigation/type';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Logo from "../../../../../assets/logos/red-white-icon.png";
import Auction from "../../../../../assets/icons/auction.png";
import Cart from "../../../../../assets/icons/cart.png";

type HomeNavigationProp = NativeStackNavigationProp<AppStackParamList>;

type TextPosition = "left" | "center" | "right";
type MenuAction = "Marketplace" | "Muvie Live Home" | "Themes"


type Screens =
  | "market-chat-inbox"
  | "chat-messages"
  | "all";

const menuItems: { label: MenuAction; icon?: string | any; image?: any; screens: Screens[] }[] = [
{ label: "Themes", image: Auction, screens: ["market-chat-inbox", "chat-messages"] },
  { label: "Marketplace", image: Cart, screens: ["market-chat-inbox", "chat-messages"] },
  { label: "Muvie Live Home", image: Logo, screens: ["all"] },
];

interface Props {
  userName?: string;
  userAvatarUrl?: string;
  OnlineStatus?: OnlineStatus | undefined;
  onBack: () => void;
  onMenu?: () => void;
  roomId?: string;
  title?: string;
  screen?: Screens;
  unread?: number;

}

const ChatHeader: React.FC<Props> = ({
  userName,
  userAvatarUrl,
  OnlineStatus,
  onBack,
  onMenu,
  roomId,
  title,
  screen,
  unread,
}) => {
  const insets = useSafeAreaInsets();
  const auth = useAuthStore(state => state.user)
  const currentUserId = auth?.id
  const user = useAuthStore(state => state.user);
  const navigation = useNavigation<HomeNavigationProp>();
  const [menuVisible, setMenuVisible] = useState(false);
  const {
    isTyping,
  } = useRoomEvents({
    roomId,
    currentUserId,
  });

  const handleMenuAction = (action: MenuAction | undefined) => {
    setMenuVisible(false);

    switch (action) {
      case "Themes":
        navigation.navigate("Profile");
        break;
      case "Marketplace":
        navigation.navigate('MarketListings', {});
        break;

      case "Muvie Live Home":
        navigation.navigate("Home");
        break;
    }
  };
  const home = menuItems.at(-1);
  return (
    <View className="h-22 bg-black px-3 flex-row items-center justify-between mt-2">

      <TouchableOpacity
        onPress={onBack}
        className="w-10 h-10 rounded-full bg-[#242529] items-center justify-center"
      >
        <Ionicons name="arrow-back" size={24} color="white" />
      </TouchableOpacity>

      {title ?

        <View className="ml-4 flex-1 items-center justify-center">
          <Text
            className="text-white text-xl font-semibold"
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>
        :
        <View className="flex-1 flex-row items-center ml-4">
          <Image
            source={
              userAvatarUrl
                ? { uri: userAvatarUrl }
                : require('../../../../../assets/icons/profile-avatar.jpg')
            }
            className="w-16 h-16 rounded-full bg-[#303030]"
          />

          <View className="ml-4 flex-1">
            <Text
              className="text-white text-xl font-semibold"
              numberOfLines={1}
            >
              {userName}
            </Text>

            <View className="flex-row items-center mt-0.5">
              {/* <View
              className={`w-3 h-3 rounded-full mr-1.5 ${OnlineStatus?.is_online ? 'bg-green-500' : 'bg-red-500'
                }`}
            /> */}
              {isTyping ?
                <Text className="text-white/60 text-sm mb-2">
                  Typing...
                </Text>
                :
                <>
                  {OnlineStatus?.is_online &&
                    <Ionicons name="ellipse" size={10} color="#22c55e" />
                  }

                  <Text className="text-white/75 text-sm ml-1.5">
                    {OnlineStatus?.is_online ? 'Active Now' : OnlineStatus?.last_seen}
                  </Text>
                </>
              }
            </View>
          </View>
        </View>
      }
      {screen === "market-chat-inbox" ?
        <View className="flex-row items-center gap-2">
          <Ionicons name="chatbox-ellipses-outline" size={24} color="white" />
          <Text className="text-white font-bold mr-2">
            {unread}
          </Text>
        </View>
        :
        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          className={`w-11 h-11 rounded-full ${menuVisible ? 'bg-primary' : 'bg-[#242529]'} items-center justify-center ml-2`}
        >
          <Ionicons name="ellipsis-horizontal" size={24} color="white" />
        </TouchableOpacity>
      }
      <Modal
        transparent
        animationType="fade"
        visible={menuVisible}
        statusBarTranslucent
        onRequestClose={() => setMenuVisible(false)}
      >
        <View style={styles.menuOverlay}>
          <Pressable
            accessibilityLabel="Close menu"
            onPress={() => setMenuVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.menu, { top: insets.top + 80 }]}>
            {menuItems.map(item => (
              screen !== undefined && item.screens.includes(screen) &&
              <TouchableOpacity
                key={item.label}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                activeOpacity={0.7}
                onPress={() => handleMenuAction(item.label)}
                style={styles.menuItem}
              >
                {item.icon ?
                  <Ionicons name={item.icon} size={22} color="#fff" />
                  :
                  <Image source={item.image} className="h-6 w-6" resizeMode="contain" />
                }
                <Text style={styles.menuItemText}>{item.label}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              key={home?.label}
              accessibilityRole="button"
              accessibilityLabel={home?.label}
              activeOpacity={0.7}
              onPress={() => handleMenuAction(home?.label)}
              style={styles.menuItem}
            >
              {home?.icon ?
                <Ionicons name={home?.icon} size={22} color="#fff" />
                :
                <Image source={home?.image} className="h-6 w-6" resizeMode="contain" />
              }
              <Text style={styles.menuItemText}>{home?.label}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default ChatHeader;

const styles = StyleSheet.create({
  menuOverlay: {
    flex: 1,
  },
  menu: {
    position: "absolute",
    right: 12,
    width: 240,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#1c1c1e",
    elevation: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  menuItem: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
  },
  menuItemText: {
    color: "#fff",
    fontSize: 15,
  },
});