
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
    is_thumbnail?: boolean;
};

export type ExistingListingMedia = {
    media_id: string;
    media_url: string;
    media_type: string;
    is_thumbnail?: boolean;
};

interface ListingMediaPickerProps {
    media: ListingMedia[];
    maxMedia?: number;
    onAdd: () => void;
    onRemove: (id: string) => void;

    existingMedia?: ExistingListingMedia[];
    isExistingMediaLoading?: boolean;
    isExistingMediaError?: boolean;
    existingMediaError?: unknown;
    refetchExistingMedia?: () => void | Promise<unknown>;
}

type MediaItem =
    | {
        id: string;
        uri: string;
        type: string;
        duration?: number;
        is_thumbnail?: boolean;
        isExisting: true;
    }
    | {
        id: string;
        uri: string;
        type: string;
        duration?: number;
        is_thumbnail?: boolean;
        isExisting: false;
    };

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

    existingMedia = [],
    isExistingMediaLoading = false,
    isExistingMediaError = false,
    existingMediaError,
    refetchExistingMedia,
}) => {
    const totalMedia = existingMedia.length + media.length;

    const canAddMore = totalMedia < maxMedia;

    // Combine existing and newly selected media.
    const combinedMedia: MediaItem[] = [
        ...existingMedia.map(item => ({
            id: item.media_id,
            uri: item.media_url,
            type: item.media_type,
            is_thumbnail: item.is_thumbnail,
            isExisting: true as const,
        })),
        ...media.map(item => ({
            id: item.id,
            uri: item.uri,
            type: item.type ?? '',
            duration: item.duration,
            is_thumbnail: item.is_thumbnail,
            isExisting: false as const,
        })),
    ];

    // Preserve the existing cover.
    // If no existing cover exists, use the first new photo.
    const hasExistingCover = existingMedia.some(
        item => item.is_thumbnail,
    );

    const firstNewPhoto = !hasExistingCover
        ? media.find(item => item.type?.startsWith('image/'))
        : undefined;

    const renderMedia = ({ item }: { item: MediaItem }) => {
        const isVideo = item.type.toLowerCase().startsWith('video');

        const isCover = item.is_thumbnail ||
            (!hasExistingCover &&
                firstNewPhoto?.id === item.id &&
                !item.isExisting);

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
                            {item.duration !== undefined
                                ? formatDuration(item.duration)
                                : 'VIDEO'}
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

                {/* Existing media indicator */}
                {item.isExisting && (
                    <View className="absolute top-1 right-1 bg-black/60 px-2 py-1 rounded-md">
                        <Text className="text-white text-[9px] font-bold">
                            EXISTING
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

                {/* Remove newly selected media only */}
                {!item.isExisting && (
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => onRemove(item.id)}
                        accessibilityRole="button"
                        className="absolute -top-2 -right-2 h-7 w-7 items-center justify-center rounded-full bg-red-600"
                    >
                        <Ionicons
                            name="close"
                            size={18}
                            color="#fff"
                        />
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    return (
        <View className="w-full gap-3">

            <Text className="text-white text-base font-semibold">
                Photos & Videos
            </Text>

            {/* Existing media loading */}
            {isExistingMediaLoading && (
                <Text className="text-white/70">
                    Loading existing media...
                </Text>
            )}

            {/* Existing media error */}
            {isExistingMediaError && (
                <View className="flex-row items-center gap-2">
                    <Text className="flex-1 text-red-400">
                        {existingMediaError instanceof Error
                            ? existingMediaError.message
                            : 'Could not load existing media.'}
                    </Text>

                    <TouchableOpacity
                        onPress={() => refetchExistingMedia?.()}
                        accessibilityRole="button"
                    >
                        <Text className="text-primary font-semibold">
                            Retry
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Unified media list */}
            {!isExistingMediaLoading && !isExistingMediaError && (
                <FlatList
                    horizontal
                    data={combinedMedia}
                    keyExtractor={item =>
                        `${item.isExisting ? 'existing' : 'new'}-${item.id}`
                    }
                    renderItem={renderMedia}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingVertical: 8,
                        paddingRight: 8,
                        flexGrow: 1,
                    }}
                    ListEmptyComponent={
                        <View className="flex-1 items-center justify-center">
                            <Text className="text-white/70 text-sm text-center mb-4">
                                Add photos or videos to showcase your product.
                            </Text>

                            {canAddMore && (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={onAdd}
                                    className="h-28 w-28 flex items-center justify-center rounded-xl bg-gray border border-dashed border-white/40"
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
                            )}
                        </View>
                    }
                    ListFooterComponent={
                        combinedMedia.length > 0 && canAddMore ? (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={onAdd}
                                className="h-28 w-28 flex items-center justify-center rounded-xl bg-gray border border-dashed border-white/40"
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
            )}

            {/* Media information */}
            <View className="w-full gap-1">

                <Text className="text-white font-semibold">
                    Photos & Videos: {totalMedia} of {maxMedia}
                </Text>

                <Text className="text-white/70 text-sm">
                    Max video duration: 15 seconds
                </Text>

                <Text className="text-white">
                    First photo is the main picture: Drag pictures to reorder.
                </Text>

                <Text className="text-white">
                    Format Supported: jpg, jpeg, png, heic, webp | Max Size 10MB
                </Text>

            </View>
        </View>
    );
};

export default ListingMediaPicker;