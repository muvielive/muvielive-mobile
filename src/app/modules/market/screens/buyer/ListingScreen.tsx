
import React, { useEffect, useMemo, useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    Image,
    TouchableOpacity,
    FlatList,
    Dimensions,
    StatusBar,
    Pressable,
    ImageSource,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import Share from 'react-native-share';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserStackParamList } from '../../../../navigation/type';
import { formatMoney, getApiErrorMessage2, getHoursSince } from '../../../../lib/utils';
import { Listing } from '../../api/market.types';
import { useDeleteListing, useListing, useListMedia, useOwnedListing, useUpdateListingStatus } from '../../hooks';
import GradientButton from '../../../../components/ui/GradientButton';
import FavoritePlus from '../../../../../../assets/icons/favorite-plus.png';
import { ImageSkeleton } from '../../../../components/ui/loaders/ImageSkeleton';
import BottomSheetModal from '../../../../components/ui/BottomSheetModal';
import { useNavigation } from '@react-navigation/native';
import Chat from '../../../../../../assets/icons/inbox-chat.png';
import SendOffer from '../../../../../../assets/icons/send-offer.png';
import EditDoc from "../../../../../../assets/icons/edit-doc.png";
import RefreshBadge from "../../../../../../assets/icons/refresh-badge.png";
import BoxCancel from "../../../../../../assets/icons/box-cancel.png";
import Modal from '../../../../components/ui/Modal';
import BottomTab from '../../../../components/ui/BottomTab';
import { JUSTLISTED_HOURS } from '../../../../lib/constants';
import Badge from '../../../../components/ui/Badge';
import Input from '../../../../components/form/Input';

type ListingImage = string | { url: string };

export interface MarketListing {
    id: string;
    name: string;
    price: number;
    currency?: string;
    location?: string;
    status: 'published' | 'draft' | 'out-of-stock' | 'sold';
    images?: ListingImage[];
    image?: string;
    clicks?: number;
    saves?: number;
    shares?: number;
}

interface ViewListingScreenProps {
    route: {
        params: {
            listing: Listing;
        };
    };
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function ListingScreen({ route }: ViewListingScreenProps) {
    const navigation = useNavigation<HomeNavigationProp>();
    const initialListing = route.params.listing;

    const queryClient = useQueryClient();

    const {
        listing: refreshedListing,
        refetch: refetchListing,
        isLoading: isListingLoading,
    } = useListing(initialListing.id);

    const listing = refreshedListing ?? initialListing;
    const [activeMedia, setActiveMedia] = useState(0);
    const [openBottomModal, setOpenBottomModal] = useState(false);
    const [active, setActive] = useState('');
    const [status, setStatus] = useState('');
    const [openConfirm, setOpenConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [alertType, setAlertType] = useState('');
    const [message, setMessage] = useState("Hi, is this available?")
    const deleteListing = useDeleteListing();
    const updateListingStatus = useUpdateListingStatus();

    const {
        media,
        isLoading,
        isError,
        error
    } = useListMedia(listing.id)

    const hours = getHoursSince(String(listing.created_at))

    const shareMore = async () => {
        const shareOptions = {
            title: 'Share Image',
            message: 'Take a look at this picture!',
            // For files/images, use a local URI or base64 data string
            url: 'http://muvielive.com',
            type: 'image/png',
        };

        try {
            const ShareResponse = await Share.open(shareOptions);

            setAlert({
                title: 'Successful',
                message: 'You have successfully shared your profile.',
            });
            setAlertType("success");
        } catch (error) {
            // Handles user canceling the share sheet gracefully

            throw new Error("Error sharing: " + error)
        }
    };

    const handleDeleteListing = async (listingId: string) => {
        setIsDeleting(true);

        try {
            await deleteListing.mutateAsync({
                listingId: listingId
            });
            await queryClient.invalidateQueries({
                queryKey: ['market-owned-listings'],
            });

        } catch (error: unknown) {
            setAlert({
                title: 'Listing Deletion Failed',
                message:
                    getApiErrorMessage2(error, 'Please try again in a moment.')
            });
            setIsDeleting(false);
        } finally {
            setIsDeleting(false);
        }
    };

    const updateListingStatuses = async (
        listingId: string,
        status: string,
    ) => {
        setIsUpdating(true);

        try {
            const resp = await updateListingStatus.mutateAsync({
                listing_ids: [listingId],
                status,
            });

            await refetchListing();
            setOpenConfirm(false);
            await queryClient.invalidateQueries({
                queryKey: ['market-owned-listings'],
            });

            setAlert({
                title: 'Listing Status Update',
                message: resp.message,
            });

            setAlertType('success');

        } catch (error) {
            setAlert({
                title: 'Listing update failed',
                message: getApiErrorMessage2(
                    error,
                    'Please try again in a moment.',
                ),
            });

            setAlertType('error');

        } finally {
            setIsUpdating(false);
        }
    };

    const avatarUri = 'userAvatar.uri';


    return (
        <SafeAreaView className="flex-1 bg-black pt-12">

            <ScreenTopCenter
                title="Listing Details"
                rightIconName="ellipsis-horizontal"
                textPosition="left"
                screen="owned-listing"
                textLeftSpace="left-20"
                onRightButtonPress={() => {
                    setOpenBottomModal(true)
                }}
            />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 40 }}
            >

                <View className="mt-2 mx-2">

                    {media.length > 0 ? (

                        <View className="relative">
                            <FlatList
                                data={[...media].sort((a, b) => (a.is_thumbnail === true ? -1 : b.is_thumbnail === true ? 1 : 0))}
                                horizontal
                                pagingEnabled
                                showsHorizontalScrollIndicator={false}
                                keyExtractor={(item) => item.media_id}
                                onMomentumScrollEnd={(event) => {
                                    const index = Math.round(
                                        event.nativeEvent.contentOffset.x /
                                        (SCREEN_WIDTH - 10)
                                    );

                                    setActiveMedia(index);
                                }}
                                renderItem={({ item }) => (
                                    <Image
                                        source={{ uri: item.media_url }}
                                        style={{
                                            width: SCREEN_WIDTH - 10,
                                            height: 300,
                                        }}
                                        resizeMode="cover"
                                    />
                                )}
                            />


                            {media.length > 1 && (
                                <View className="absolute bottom-5 self-center flex-row items-center bg-black/70 rounded-full px-3 py-2 gap-3">
                                    {[...media]
                                        .sort((a, b) => (a.is_thumbnail === true ? -1 : b.is_thumbnail === true ? 1 : 0))
                                        .map((_, index) => (
                                            <View
                                                key={index}
                                                className={`w-2.5 h-2.5 rounded-full ${activeMedia === index
                                                    ? 'bg-white'
                                                    : 'bg-neutral-500'
                                                    }`}
                                            />
                                        ))}
                                </View>
                            )}

                        </View>

                    ) : (
                        isLoading ?
                            <View className="min-h-[300px] items-center justify-center">
                                <ImageSkeleton />
                            </View>
                            :
                            isError ?
                                <View className="h-[350px] bg-[#1D1D1F] items-center justify-center">
                                    <Ionicons
                                        name="image-outline"
                                        size={60}
                                        color="#737373"
                                    />

                                    <Text className="text-neutral-500 mt-3">
                                        {error ? error.message : "Unable to fetch listing media."}
                                    </Text>
                                </View>
                                :
                                <View className="h-[350px] bg-[#1D1D1F] items-center justify-center">
                                    <Ionicons
                                        name="image-outline"
                                        size={60}
                                        color="#737373"
                                    />

                                    <Text className="text-neutral-500 mt-3">
                                        No listing image
                                    </Text>
                                </View>
                    )}

                </View>

                {/* Listing Information */}
                <View className="px-2 mt-6">

                    <Text className="text-white text-[22px] leading-[34px] font-medium">
                        {listing.name}
                    </Text>

                    <Text className="text-primary text-[22px] font-bold mt-2">
                        {formatMoney(Number(listing.price_from), 'NGN', 'en-NG')}
                    </Text>

                    {!listing.is_nearby && hours <= JUSTLISTED_HOURS && (
                        <Text className="text-white text-md font-medium mt-1">
                            Just listed
                        </Text>
                        // <Badge label="Just Listed" variant="success" className="bg-white" rounded={false} />
                    )}

                </View>

                {/* Primary Actions */}
                <View className="bg-gray h-43 px-3 py-6 mt-6 mx-2 rounded-xl gap-3">
                    <View className="flex-row items-center justify-start gap-2">
                        <View className="flex items-center justify-center rounded-full bg-primary h-12 w-12">
                            <Ionicons name="cart-outline" size={24} color="#fff" />
                        </View>
                        <Text className="text-white text-lg font-bold">
                            Message Seller
                        </Text>
                    </View>
                    <View className="flex-row items-center justify-between gap-2">
                        <View className="w-[73%] bg-transparent">
                            <Input
                                value={message}
                                onChangeText={(message) => setMessage(message)}
                                containerClassName="bg-[#3a3a3a] rounded-full"
                                inputClassName="bg-[#3a3a3a] rounded-full border border-[#3a3a3a] px-4"
                            />
                        </View>
                        <View className="w-[23%]">
                            <GradientButton
                                title={isUpdating ? 'sending...' : 'Send'}
                                disabled={isUpdating}
                                onPress={() => updateListingStatuses(listing.id, status)}
                                className={`w-full flex-1 overflow-hidden rounded-2xl ${isUpdating ? 'opacity-50' : ''
                                    }`}
                                size="sm"
                                textClassName="text-xl font-medium"
                            />
                        </View>
                    </View>
                </View>

                {/* Secondary Actions */}
                <View className="flex-row items-start justify-between px-2 mt-7">
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => { }}
                        disabled={isUpdating}
                        className={`flex-1 items-center ${isUpdating ? 'opacity-0.5' : ''}`}
                    >
                        <View className="w-[58px] h-[58px] rounded-full bg-gray items-center justify-center">

                            <Image
                                source={SendOffer}
                                resizeMode='contain'
                                className="w-7 h-7"
                            />
                        </View>

                        <Text className="text-white text-sm mt-3 text-center">
                            Send offer
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => { }}
                        disabled={isUpdating}
                        className={`flex-1 items-center ${isUpdating ? 'opacity-0.5' : ''}`}
                    >
                        <View className="w-[58px] h-[58px] rounded-full bg-gray items-center justify-center">

                            <Ionicons
                                name="arrow-redo-outline"
                                size={28}
                                color="#F5F5F5"
                            />

                        </View>

                        <Text className="text-white text-sm mt-3 text-center">
                            Share
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => { }}
                        disabled={isUpdating}
                        className={`flex-1 items-center ${isUpdating ? 'opacity-0.5' : ''}`}
                    >
                        <View className="w-[58px] h-[58px] rounded-full bg-gray items-center justify-center">

                            <Ionicons
                                name="notifications-outline"
                                size={28}
                                color="#F5F5F5"
                            />

                        </View>

                        <Text className="text-white text-sm mt-3 text-center">
                            Notification
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => { }}
                        disabled={isUpdating}
                        className={`flex-1 items-center ${isUpdating ? 'opacity-0.5' : ''}`}
                    >
                        <View className="w-[58px] h-[58px] rounded-full bg-gray items-center justify-center">

                            <Image
                                source={FavoritePlus}
                                resizeMode='contain'
                                className="w-7 h-7"
                            />
                        </View>

                        <Text className="text-white text-sm mt-3 text-center">
                            Save
                        </Text>
                    </TouchableOpacity>

                </View>
                <View className="px-2 mt-10">
                    <TouchableOpacity
                        className="flex-row items-center gap-2"
                        onPress={() => navigation.navigate('MarketSeller', {
                            sellerId: listing.user_id,
                        })}
                    >
                        <Text className="text-white text-2xl font-bold">Seller</Text>
                        <Ionicons name="chevron-forward" size={24} color="#fff" />
                    </TouchableOpacity>
                    {/* <View className="flex-row items-center justify-start gap-4">
                        {user?.avatar ?
                            <Image
                                source={{
                                    uri: avatarUri
                                }}
                                resizeMode="cover"
                                className="h-16 w-16 justify-center rounded-full"
                            />
                            :
                            <Image
                                source={Avatar}
                                resizeMode="contain"
                                className="h-16 w-16 justify-center"
                            />}
                        <View className="flex gap-1">
                            <Text className="text-white text-xl font-bold">{capWords(user?.name)}</Text>
                            <Text className="text-white/50">Listing on Muvie Live Marketplace</Text>
                        </View>
                    </View> */}
                </View>
                {/* Marketplace Insights */}
                <View className="px-2 mt-10 mb-16 pb-16">
                    <Text className="text-white text-xl font-bold">
                        Office & Address
                    </Text>
                    <View className="flex-row items-center mt-1">

                        <Text className="text-white/80 text-xl">
                            {listing.location || 'Location unavailable'}
                        </Text>

                    </View>

                </View>
                <BottomSheetModal
                    visible={openBottomModal}
                    onClose={() => {
                        setOpenBottomModal(false);
                        setStatus('');
                    }}
                    height="45%"
                    backgroundColor="#282626"
                // showCloseButton={false}
                >
                    <View className="flex-1 items-start gap-1 px-4">

                        <TouchableOpacity
                            className="flex-row items-center gap-2"
                            onPress={() => { setActive('share') }}
                        >
                            <View className="w-14 h-14 items-center justify-center">
                                <Image
                                    source={Chat}
                                    resizeMode='contain'
                                    className="w-7 h-7"
                                />
                            </View>
                            <Text className="text-white/80 text-lg font-bold">View Messages</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-row items-center gap-2"
                            onPress={() => {
                                navigation.navigate('EditMarketListing', { listing: listing })
                            }}
                        >
                            <View className="w-14 h-14 items-center justify-center">
                                <Image
                                    source={EditDoc}
                                    resizeMode='contain'
                                    className="w-7 h-7"
                                />
                            </View>
                            <Text className="text-white/80 text-md font-bold">Edit Listing</Text>
                        </TouchableOpacity>
                        {listing.status !== 'published' &&
                            <TouchableOpacity
                                className="flex-row items-center gap-2"
                                onPress={() => { setActive('friends') }}
                            >
                                <View className="w-14 h-14 items-center justify-center">
                                    <Image
                                        source={RefreshBadge}
                                        resizeMode='contain'
                                        className="w-7 h-7"
                                    />
                                </View>
                                <Text className="text-white/80 text-md font-bold">Renew Listing</Text>
                            </TouchableOpacity>
                        }
                        <TouchableOpacity
                            className="flex-row items-center gap-2"
                            onPress={() => { setActive('friends') }}
                        >
                            <View className="w-14 h-14 items-center justify-center">
                                <Image
                                    source={BoxCancel}
                                    resizeMode='contain'
                                    className="w-7 h-7"
                                />
                            </View>
                            <Text className="text-white/80 text-md font-bold">Mark as Out of Stock</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-row items-center gap-2"
                            onPress={() => { handleDeleteListing(listing.id) }}
                        >
                            <View className="w-14 h-14 items-center justify-center">
                                <Ionicons name="trash-outline" size={24} color="#fff" />
                            </View>
                            <Text className="text-white/80 text-md font-bold">
                                {isDeleting ? 'Deleting' : 'Delete Listing'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="flex-row items-center gap-2"
                            onPress={() => {
                                shareMore();
                                setActive('more');
                            }}
                        >
                            <View className="w-14 h-14 items-center justify-center">
                                <Ionicons name="arrow-redo-outline" size={24} color="#fff" />
                            </View>
                            <Text className="text-white/80 text-md font-bold">Share</Text>
                        </TouchableOpacity>
                    </View>
                </BottomSheetModal>
                <Modal
                    visible={openConfirm}
                    onClose={() => {
                        !isUpdating ?
                            setOpenConfirm(false)
                            : {}
                    }}
                    position="center"
                    height="25%"
                    backgroundColor="#1C1C1E"
                    backdropOpacity={0.8}
                >
                    <View className="flex-1 px-4">
                        <View className="mt-5 items-start">
                            <View className="flex gap-6 mb-4">
                                {status === 'sold' ?
                                    <Text className="text-md leading-5 text-white">
                                        Are you sure you want to mark this listing as sold?
                                    </Text>
                                    : status === 'published' ?
                                        <Text className="text-md leading-5 text-white">
                                            Are you sure you want to renew this listing?
                                        </Text>
                                        : null}

                                {status === 'sold' ?
                                    <Text className="text-md leading-5 text-white">
                                        Your listing status will be seen as sold
                                        on <Text className="text-primary">Muvie Live</Text>.
                                    </Text>
                                    : status === 'published' ?
                                        <Text className="text-md leading-5 text-white">
                                            Your listing will be visible as available
                                            on <Text className="text-primary">Muvie Live</Text> instantly.
                                        </Text>
                                        : null}
                            </View>
                        </View>
                        <View className="flex-row items-center justify-center gap-3 mt-2">
                            <Pressable
                                accessibilityRole="button"
                                className={`w-1/2 h-14 items-center justify-center rounded-xl bg-white text-black ${isUpdating ? 'opacity-50' : ''
                                    }`}
                                disabled={isUpdating}
                                onPress={() =>
                                    setOpenConfirm(false)
                                }
                            >
                                <Text className="font-bold text-lg text-black">
                                    Cancel
                                </Text>
                            </Pressable>
                            {status === 'sold' ?
                                <GradientButton
                                    title={isUpdating ? 'Marking as sold...' : 'Mark as Sold'}
                                    disabled={isUpdating}
                                    onPress={() => updateListingStatuses(listing.id, status)}
                                    className={`w-1/2 flex-1 overflow-hidden rounded-xl ${isUpdating ? 'opacity-50' : ''
                                        }`}
                                    size="md"
                                    textClassName="text-lg font-bold"
                                />
                                :
                                status === 'published' ?
                                    <GradientButton
                                        title={isUpdating ? 'Renewing listing...' : 'Renew Listing'}
                                        disabled={isUpdating}
                                        onPress={() => updateListingStatuses(listing.id, status)}
                                        className={`w-1/2 flex-1 overflow-hidden rounded-xl ${isUpdating ? 'opacity-50' : ''
                                            }`}
                                        size="md"
                                        textClassName="text-lg font-bold"
                                    />
                                    : null}

                        </View>
                    </View>
                </Modal>
            </ScrollView>
            <BottomTab activeTab="market" />
        </SafeAreaView>
    );
}
