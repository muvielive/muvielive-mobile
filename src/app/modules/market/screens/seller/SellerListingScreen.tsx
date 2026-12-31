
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
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import Share from 'react-native-share';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserStackParamList } from '../../../../navigation/type';
import { formatMoney, getApiErrorMessage2, getCurrency } from '../../../../lib/utils';
import { Listing } from '../../api/market.types';
import { useDeleteListing, useListMedia, useOwnedListing, useUpdateListingStatus } from '../../hooks';
import GradientButton from '../../../../components/ui/GradientButton';
import FavoritePlus from '../../../../../../assets/icons/favorite-plus.png';
import TagBox from '../../../../../../assets/icons/box-tag.png';
import { ImageSkeleton } from '../../../../components/ui/loaders/ImageSkeleton';
import BottomSheetModal from '../../../../components/ui/BottomSheetModal';
import { useNavigation } from '@react-navigation/native';
import Chat from '../../../../../../assets/icons/inbox-chat.png';
import EditDoc from "../../../../../../assets/icons/edit-doc.png";
import RefreshBadge from "../../../../../../assets/icons/refresh-badge.png";
import BoxCancel from "../../../../../../assets/icons/box-cancel.png";
import Modal from '../../../../components/ui/Modal';
import BottomTab from '../../../../components/ui/BottomTab';
import { ListingDetailFields } from '../../components/ListingDetailFields';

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

    onMarkAsSold?: (listing: MarketListing) => void;
    onRenew?: (listing: MarketListing) => void;
    onPause?: (listing: MarketListing) => void;
    onEdit?: (listing: MarketListing) => void;
    onMore?: (listing: MarketListing) => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const RED = '#EF233C';
type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function SellerListingScreen({ route }: ViewListingScreenProps) {
    const navigation = useNavigation<HomeNavigationProp>();
    const initialListing = route.params.listing;

    const queryClient = useQueryClient();

    const {
        listing: refreshedListing,
        refetch: refetchListing,
        isLoading2: isListingLoading,
    } = useOwnedListing(initialListing.id);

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
    const deleteListing = useDeleteListing();
    const updateListingStatus = useUpdateListingStatus();

    const {
        media,
        isLoading,
        isError,
        error
    } = useListMedia(listing.id)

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

    const renderAction = (
        icon: string,
        label: string,
        onPress: () => void
    ) => (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            disabled={isUpdating}
            className={`flex-1 items-center ${isUpdating ? 'opacity-0.5' : ''}`}
        >
            <View className="w-[58px] h-[58px] rounded-full bg-gray items-center justify-center">
                <Ionicons
                    name={icon as any}
                    size={28}
                    color="#F5F5F5"
                />
            </View>

            <Text className="text-white text-sm mt-3 text-center">
                {label}
            </Text>
        </TouchableOpacity>
    );

    const currency = getCurrency('value', listing.currency)

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">

            <ScreenTopCenter
                title="Your Listings"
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

                    <Text className="text-white text-3xl leading-[38px] font-medium">
                        {listing.name}
                    </Text>

                    <Text className="text-[#FF3045] text-[24px] font-bold mt-3">
                        {formatMoney(Number(listing.price ?? listing.price_from), listing.currency, currency?.locale)}
                    </Text>

                    <View className="flex-row items-center mt-1">

                        <Text className="text-white/80 text-xl">
                            {listing.location || 'Location unavailable'}
                        </Text>

                    </View>

                </View>

                {/* Primary Actions */}
                <View className="px-5 mt-7 gap-3">

                    <GradientButton
                        title={listing.status === 'sold' ? "Sold Out" : "Mark as Sold"}
                        disabled={listing.status === 'sold' || isUpdating}
                        onPress={() => {
                            setStatus('sold');
                            setOpenConfirm(true);
                        }}
                        className="w-full rounded-lg ${listing.status === 'sold' || isUpdating ? 'opacity-0.5' : ''}"
                        textClassName="text-xl font-medium"
                    />

                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() => {
                            setStatus('published');
                            setOpenConfirm(true);
                        }}
                        disabled={listing.status === 'published' || isUpdating}
                        className={`w-full h-14 items-center justify-center rounded-lg bg-gray ${listing.status === 'published' || isUpdating ? 'opacity-0.5' : ''}`}
                    >
                        <Text className="text-white text-xl font-medium">
                            {listing.status === 'published' ? 'Available' : 'Renew Listing'}
                        </Text>
                    </TouchableOpacity>

                </View>

                {/* Secondary Actions */}
                <View className="flex-row items-start justify-between px-2 mt-7">

                    {renderAction(
                        listing.status === 'draft'
                            ? 'play'
                            : 'pause',
                        listing.status === 'draft'
                            ? 'Resume listing'
                            : 'Pend listing',
                        () => updateListingStatuses(listing.id, 'draft')
                    )}

                    {renderAction(
                        'arrow-redo-outline',
                        'Share',
                        shareMore
                    )}

                    {renderAction(
                        'document-text-outline',
                        'Edit listing',
                        () => {
                            navigation.navigate('EditMarketListing', { listing: listing })
                        }
                    )}

                    {renderAction(
                        'ellipsis-horizontal',
                        'More',
                        () => { }
                    )}

                </View>

                {/* Marketplace Insights */}
                <View className="px-2 mt-12">

                    <Text className="text-white text-[22px] font-semibold mb-5">
                        Marketplace insights
                    </Text>

                    {/* Listing Clicks */}
                    <View className="flex-row items-center mb-5">

                        <Ionicons
                            name="eye-outline"
                            size={28}
                            color="white"
                        />

                        <Text className="text-white text-xl ml-6">
                            {0}
                        </Text>

                        <Text className="text-white text-xl ml-5">
                            Clicks on listing
                        </Text>

                    </View>

                    {/* Listing Saves */}
                    <View className="flex-row items-center mb-5">

                        <Image
                            source={FavoritePlus}
                            className="h-7 w-7"
                            resizeMode="contain"
                        />

                        <Text className="text-white text-xl ml-7">
                            {0}
                        </Text>

                        <Text className="text-white text-xl ml-5">
                            Listing Saves
                        </Text>

                    </View>

                    {/* Listing Shares */}
                    <View className="flex-row items-center mb-5">

                        <Ionicons
                            name="arrow-redo-outline"
                            size={28}
                            color="white"
                        />

                        <Text className="text-white text-xl ml-6">
                            {0}
                        </Text>

                        <Text className="text-white text-xl ml-5">
                            Listing shares
                        </Text>

                    </View>

                </View>
                <ListingDetailFields
                    listing={listing}
                    // officeAddress={seller?.office_address}
                />
                <BottomSheetModal
                    visible={openBottomModal}
                    onClose={() => {
                        setOpenBottomModal(false);
                        setStatus('');
                    }}
                    height="45%"
                    backgroundColor="#282626"
                    topRadius={32}
                >
                    <View className="flex-1 items-start gap-1 px-4 mt-3">
                        <TouchableOpacity
                            className="flex-row items-center gap-2"
                            onPress={() => navigation.navigate('SellerMarketListings')}
                        >
                            <View className="w-14 h-14 items-center justify-center">
                                <Image
                                    source={TagBox}
                                    resizeMode='contain'
                                    className="w-7 h-7"
                                />
                            </View>
                            <Text className="text-white/80 text-lg font-bold">My Listings</Text>
                        </TouchableOpacity>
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
