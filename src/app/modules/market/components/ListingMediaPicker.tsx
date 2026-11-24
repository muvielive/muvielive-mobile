
import React from 'react';

import {
    View,
    Text,
    Image,
    TouchableOpacity,
    FlatList,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

import AddPhone from '../../../../../assets/icons/add-photo.png';

export type ListingMedia = {
    id: string;
    uri: string;
    type?: string;
    fileName?: string;
    fileSize?: number;
    width?: number;
    height?: number;
    duration?: number;
};

interface ListingMediaPickerProps {
    media: ListingMedia[];
    maxMedia?: number;
    onAdd: () => void;
    onRemove: (id: string) => void;
}

const formatDuration = (seconds: number = 0) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
};

const ListingMediaPicker: React.FC<ListingMediaPickerProps> = ({
    media,
    maxMedia = 10,
    onAdd,
    onRemove,
}) => {
    const canAddMore = media.length < maxMedia;

    const firstPhoto = media.find(
        item => item.type?.startsWith('image/'),
    );

    const renderMedia = ({ item }: { item: ListingMedia }) => {
        const isVideo = item.type?.startsWith('video/');

        const isCover = firstPhoto?.id === item.id;

        return (
            <View className="relative h-28 w-28 mr-3">

                {/* Media preview */}
                {isVideo ? (
                    <View className="h-full w-full items-center justify-center rounded-xl bg-neutral-800">

                        <Ionicons
                            name="videocam"
                            size={36}
                            color="#fff"
                        />

                        <Text className="text-white text-xs font-semibold mt-2">
                            {formatDuration(item.duration)}
                        </Text>

                    </View>
                ) : (
                    <Image
                        source={{ uri: item.uri }}
                        resizeMode="cover"
                        className="h-full w-full rounded-xl bg-neutral-800"
                    />
                )}

                {/* Video indicator */}
                {isVideo && (
                    <View className="absolute top-1 left-1 bg-black/60 px-2 py-1 rounded-md">
                        <Text className="text-white text-[9px] font-bold">
                            VIDEO
                        </Text>
                    </View>
                )}

                {/* Cover indicator */}
                {isCover && (
                    <View className="absolute bottom-1 left-1 bg-primary px-2 py-1 rounded-md">
                        <Text className="text-white text-[9px] font-bold">
                            COVER
                        </Text>
                    </View>
                )}

                {/* Remove button */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => onRemove(item.id)}
                    className="absolute -top-2 -right-2 h-7 w-7 items-center justify-center rounded-full bg-red-600"
                >
                    <Ionicons
                        name="close"
                        size={18}
                        color="#fff"
                    />
                </TouchableOpacity>

            </View>
        );
    };

    return (
        <View className="flex-1 items-center justify-center gap-3">

            {media.length === 0 && (
                <Text className="text-white/70 text-sm">
                    Add photos or videos to showcase your product.
                </Text>
            )}
            {/* Horizontal media list */}
            <FlatList
                horizontal
                data={media}
                keyExtractor={item => item.id}
                renderItem={renderMedia}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                    paddingVertical: 8,
                    paddingRight: 8,
                }}
                ListFooterComponent={
                    canAddMore ? (
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={onAdd}
                            className="h-28 w-28 items-center justify-center rounded-xl bg-gray border border-dashed border-white/40"
                        >
                            <Image
                                source={AddPhone}
                                resizeMode="contain"
                                className="h-10 w-10"
                            />

                            <Text className="text-white text-xs mt-2">
                                Add Media
                            </Text>

                        </TouchableOpacity>
                    ) : undefined
                }
            />
            <View className="flex-1">
                <View className="flex-row items-center justify-start gap-2">
                    <Text className="text-white font-semibold">
                        Photos & Videos: {media.length} of {maxMedia} |
                    </Text>
                    <Text className="text-white/70 text-sm">
                        Max video duration: 15 seconds
                    </Text>
                </View>
                <Text className="text-white">
                    First photo is the main picture: Drag pictures to reorder
                </Text>
                 <Text className="text-white">
                    Format Supported: jpg, jpeg, png, heic, webp | Max Size 10MB
                </Text>

            </View>
        </View>
    );
};

export default ListingMediaPicker;