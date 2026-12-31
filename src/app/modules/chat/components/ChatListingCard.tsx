import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
} from 'react-native';
import { Chat } from '../api/chat.types';

type Auth = {
    id: string;
};

type ChatListingCardProps = {
    chat: Chat;
    auth: Auth;

    onViewProfile?: () => void;
};

const ChatListingCard: React.FC<ChatListingCardProps> = ({
    chat,
    auth,
    onViewProfile,
}) => {
    if (chat.type !== 'market') {
        return null;
    }

    const isBuyer = chat?.listing?.user_id !== auth.id;

    const listingImage = chat.listing_thumbnail_url

    return (
        <View className="flex-1 items-center justify-center mt-1 mb-2 bg-transparent p-3">

            <View className="">
                <Image
                    source={{ uri: listingImage }
                    }
                    className="w-48 h-48 rounded-full bg-[#303030]"
                />
            </View>
            {/* Buyer actions */}
            {isBuyer ? (
                <View className="flex items-center justify-center gap-3 mt-3">
                    <TouchableOpacity
                        onPress={onViewProfile}
                    >
                        <Text className="text-md text-primary font-medium">
                            View Seller Profile
                        </Text>
                    </TouchableOpacity>
                    <Text className="text-white/80">
                        You started this conversation
                    </Text>
                </View>
            ) : (

                /* Seller actions */
                <View className="flex items-center justify-center gap-3 mt-3">
                    <TouchableOpacity
                        onPress={onViewProfile}
                    >
                        <Text className="text-md text-primary font-medium">
                            View Buyer Profile
                        </Text>
                    </TouchableOpacity>
                    <Text className="text-white/80">
                        {chat.user_name} started this conversation
                    </Text>
                </View>
            )}

        </View>
    );
};

export default ChatListingCard;