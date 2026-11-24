
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import {
    launchCamera,
    launchImageLibrary,
    ImagePickerResponse,
} from 'react-native-image-picker';

import { ListingMedia } from '../components/ListingMediaPicker';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ListingMediaResponse } from '../api/market.types';
import { MarketApi } from '../api/market.api';

const MAX_MEDIA = 10;
const MAX_VIDEO_DURATION = 60;

export const useListingMedia = () => {
    const [media, setMedia] = useState<ListingMedia[]>([]);
    const [isPicking, setIsPicking] = useState(false);

    const handleResponse = useCallback(
        (response: ImagePickerResponse) => {
            setIsPicking(false);

            if (response.didCancel) {
                return;
            }

            if (response.errorCode) {
                Alert.alert(
                    'Media selection failed',
                    response.errorMessage ?? 'Please try again.',
                );
                return;
            }

            if (!response.assets?.length) {
                return;
            }

            const validAssets: ListingMedia[] = [];

            for (const asset of response.assets) {
                if (!asset.uri) {
                    continue;
                }

                const isImage = asset.type?.startsWith('image/');
                const isVideo = asset.type?.startsWith('video/');

                if (!isImage && !isVideo) {
                    continue;
                }

                if (isVideo) {
                    if (asset.duration == null) {
                        Alert.alert(
                            'Invalid video',
                            'Could not determine the video duration. Please select another video.',
                        );
                        continue;
                    }

                    if (asset.duration > MAX_VIDEO_DURATION) {
                        Alert.alert(
                            'Video too long',
                            'Videos must not exceed 60 seconds.',
                        );
                        continue;
                    }
                }

                validAssets.push({
                    ...asset,
                    uri: asset.uri,
                    id: `${asset.uri}-${Date.now()}-${Math.random()}`,
                });
            }

            if (!validAssets.length) {
                return;
            }

            setMedia(previous => {
                const existingUris = new Set(
                    previous.map(item => item.uri),
                );

                const uniqueAssets = validAssets.filter(
                    item => !existingUris.has(item.uri),
                );

                const availableSlots = MAX_MEDIA - previous.length;

                if (uniqueAssets.length > availableSlots) {
                    Alert.alert(
                        'Media limit reached',
                        `You can only add ${availableSlots} more media file(s).`,
                    );
                }

                return [
                    ...previous,
                    ...uniqueAssets.slice(0, Math.max(0, availableSlots)),
                ];
            });
        },
        [],
    );

    const takePhoto = useCallback(() => {
        if (media.length >= MAX_MEDIA) {
            Alert.alert('Limit reached', 'You can only add 10 media files.');
            return;
        }

        setIsPicking(true);

        launchCamera(
            {
                mediaType: 'photo',
                quality: 0.8,
                saveToPhotos: true,
            },
            handleResponse,
        );
    }, [media.length, handleResponse]);

    const recordVideo = useCallback(() => {
        if (media.length >= MAX_MEDIA) {
            Alert.alert('Limit reached', 'You can only add 10 media files.');
            return;
        }

        setIsPicking(true);

        launchCamera(
            {
                mediaType: 'video',
                durationLimit: MAX_VIDEO_DURATION,
                videoQuality: 'high',
                saveToPhotos: true,
            },
            handleResponse,
        );
    }, [media.length, handleResponse]);

    const chooseFromGallery = useCallback(() => {
        const remaining = MAX_MEDIA - media.length;

        if (remaining <= 0) {
            Alert.alert('Limit reached', 'You can only add 10 media files.');
            return;
        }

        setIsPicking(true);

        launchImageLibrary(
            {
                mediaType: 'mixed',
                quality: 0.8,
                selectionLimit: remaining,
            },
            handleResponse,
        );
    }, [media.length, handleResponse]);

    const removeMedia = useCallback((id: string) => {
        setMedia(previous =>
            previous.filter(item => item.id !== id),
        );
    }, []);

    const clearMedia = useCallback(() => {
        setMedia([]);
    }, []);

    const reorderMedia = useCallback((fromIndex: number, toIndex: number) => {
        setMedia(previous => {
            if (
                fromIndex < 0 ||
                toIndex < 0 ||
                fromIndex >= previous.length ||
                toIndex >= previous.length
            ) {
                return previous;
            }

            const updated = [...previous];
            const [moved] = updated.splice(fromIndex, 1);

            updated.splice(toIndex, 0, moved);

            return updated;
        });
    }, []);

    return {
        media,
        isPicking,
        takePhoto,
        recordVideo,
        chooseFromGallery,
        removeMedia,
        clearMedia,
        reorderMedia,
        setMedia,
        remainingSlots: MAX_MEDIA - media.length,
        canAddMore: media.length < MAX_MEDIA,
    };
};

export const useUploadListingMedias = () => {
  return useMutation({
    mutationFn: async ({
      listingId,
      media,
    }: {
      listingId: string;
      media: ListingMedia[];
    }): Promise<ListingMediaResponse> => {
      const response = await MarketApi.uploadListingMedias(
        listingId,
        media,
      );

      if (!response.data.success) {
        throw new Error(response.data.message || 'Media upload failed.');
      }

      return response.data;
    },
  });
};

export const useListMedia = (listingId: string) => {
  const query = useQuery({
    queryKey: ['market-listing-media', listingId],

    queryFn: async () => {
      const mediaResponse = await MarketApi.listingMedia(listingId);

      if (!mediaResponse.data.success) {
        throw new Error(mediaResponse.data.message || 'Failed to load listing media.');
      }

      return mediaResponse.data.data;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    media: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
    isRefreshing: query.isRefetching,
  };
};
