
import Ionicons from 'react-native-vector-icons/Ionicons';
import React from 'react';
import {
    View,
    Text,
    Image,
    Pressable,
    Alert,
} from 'react-native';
import { ImageSkeleton } from '../../../components/ui/loaders';
import { Chat } from '../api/chat.types';
import Avatar from "../../../../../assets/icons/profile-avatar.jpg";
import { formatDynamicDate, getFirstName, subString } from '../../../lib/utils';
import { useAuthStore } from '../../auth/store/auth.store';


interface ChatColumnProps {
    chats: Chat[];
    onPress?: (chat: Chat) => void;
    imageHeight?: number;
    imageWidth?: number;
    columns?: number;
}

interface ChatColumnItemProps {
    item: Chat;
    onPress?: (chat: Chat) => void;
    imageHeight: number;
    imageWidth: number;
}

const ChatColumnItem: React.FC<ChatColumnItemProps> = ({
    item,
    onPress,
    imageHeight,
    imageWidth,
}) => {
    const [imageLoaded, setImageLoaded] = React.useState(false);
    const [imageFailed, setImageFailed] = React.useState(false);
    const auth = useAuthStore(state => state.user);

    function renderName(item: Chat) {
        if (item.listing_name) {
            return item.listing_name
        } else {
            return item.user_name
        }
    }

    function renderThumbnail(item: Chat) {
        if (item.listing_thumbnail_url) {
            return item.listing_thumbnail_url
        } else if (!item.listing_thumbnail_url && item.user_avatar_url) {
            return item.user_avatar_url
        } else {
            return '';
        }
    }

    const thumbnail = renderThumbnail(item);
    const hasImage = Boolean(thumbnail);

    React.useEffect(() => {
        setImageLoaded(false);
        setImageFailed(false);
    }, [thumbnail]);

    return (
        <Pressable
            onPress={() => onPress?.(item)}
            disabled={!onPress}
            className="flex-row items-center justify-between mb-6"
        >
            <View className="flex-1 flex-row items-center gap-4">
                <View
                    style={{
                        width: imageWidth,
                        height: imageHeight,
                        borderRadius: 12,
                        overflow: 'hidden',
                    }}
                >
                    {thumbnail && !imageFailed ? (
                        <Image
                            source={{ uri: thumbnail }}
                            style={{
                                width: imageWidth,
                                height: imageHeight,
                            }}
                            onLoad={() => setImageLoaded(true)}
                            onError={(event) => {
                                setImageFailed(true);
                                setImageLoaded(true);
                            }}
                        />
                    ) : (
                        <Image
                            source={Avatar}
                            resizeMode="cover"
                            style={{ width: imageWidth, height: imageHeight }}
                        />
                    )}
                    {hasImage && !imageLoaded && !imageFailed && (
                        <ImageSkeleton
                            height={imageHeight}
                            containerClass="absolute inset-0"
                        />
                    )}
                </View>

                <View className="flex-1">
                    <Text
                        className="text-white text-xl font-medium mt-2"
                        numberOfLines={1}
                    >
                        {subString(renderName(item), 20)}
                    </Text>
                    <View className="flex-row items-center justify-between">
                        <Text className="text-white/80 text-sm font-medium mt-2">
                            {item?.last_message.sender_id === auth?.id ? 'You' : getFirstName(item.user_name)}: {subString(item?.last_message?.content, 25)}
                        </Text>
                        <View className="flex-row items-center gap-1 mt-2">
                            <Ionicons name="ellipse" size={8} color="#DD171E" />
                            <Text className="text-primary text-sm font-medium">
                                {formatDynamicDate(item.last_message_at)}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
            {item.online_status && item.online_status.is_online ?
                <Ionicons name="ellipse" size={10} color="#22c55e" />
                :
                <Ionicons name="ellipse" size={10} color="#a39f9f" />
            }
        </Pressable>
    );
};

const ChatColumn: React.FC<ChatColumnProps> = ({
    chats,
    onPress,
    imageHeight = 60,
    imageWidth = 60,
}) => {
    return (
        <View className="pt-2">
            {chats.map((item) => (
                <ChatColumnItem
                    key={`${item.id}`}
                    item={item}
                    onPress={onPress}
                    imageHeight={imageHeight}
                    imageWidth={imageWidth}
                />
            ))}
        </View>
    );
};

export default ChatColumn;