
import Ionicons from 'react-native-vector-icons/Ionicons';
import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    Pressable,
    TouchableOpacity,
} from 'react-native';
import Share from 'react-native-share';
import { Listing, OwnedListing } from '../api/market.types';
import GradientButton from '../../../components/ui/GradientButton';
import { capWords, formatMoney, formatNumber, getApiErrorMessage2, getCurrency } from '../../../lib/utils';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import Chat from '../../../../../assets/icons/inbox-chat.png';
import EyeDoc from "../../../../../assets/icons/eye-doc.png";
import EditDoc from "../../../../../assets/icons/edit-doc.png";
import RefreshBadge from "../../../../../assets/icons/refresh-badge.png";
import BoxCancel from "../../../../../assets/icons/box-cancel.png";
import Alert from '../../../components/ui/Alert';
import { useNavigation } from '@react-navigation/native';
import { UserStackParamList } from '../../../navigation/type';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQueryClient } from '@tanstack/react-query';
import { useDeleteListing, useDeleteSave, useUpdateListingStatus } from '../hooks';
import { MarketApi } from '../api/market.api';
import Modal from '../../../components/ui/Modal';
import { ImageSkeleton } from '../../../components/ui/loaders';

type Screens = "seller-listings" | "saved-listings";

interface ListingColumnProps {
    listings: OwnedListing[];
    onPress?: (listing: OwnedListing) => void;
    imageHeight?: number;
    imageWidth?: number;
    status?: string;
    screen?: Screens;
}

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

interface ListingColumnImageProps {
    uri?: string | null;
    width: number;
    height: number;
}

const ListingColumnImage: React.FC<ListingColumnImageProps> = ({
    uri,
    width,
    height,
}) => {
    const [imageLoaded, setImageLoaded] = React.useState(false);

    return (
        <View
            style={{
                width,
                height,
                borderRadius: 10,
                overflow: 'hidden',
            }}
        >
            <Image
                source={uri ? { uri } : undefined}
                resizeMode="cover"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageLoaded(true)}
                style={{ width: '100%', height: '100%' }}
            />
            {uri && !imageLoaded && (
                <ImageSkeleton
                    height={height}
                    containerClass="absolute inset-0"
                />
            )}
        </View>
    );
};

const ListingColumn: React.FC<ListingColumnProps> = ({
    listings,
    onPress,
    imageHeight = 60,
    imageWidth = 60,
    status,
    screen = "seller-listings"
}) => {
    const navigation = useNavigation<HomeNavigationProp>();
    const queryClient = useQueryClient();
    const [currentItemId, setCurrentItemId] = useState('');
    const [openBottomModal, setOpenBottomModal] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [active, setActive] = useState('');
    const [status2, setStatus2] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [alertType, setAlertType] = useState('');
    const deleteListing = useDeleteListing();
    const updateListingStatus = useUpdateListingStatus();

    const removeSaved = useDeleteSave()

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

    const handleRemoveSaved = async (listingId: string) => {
        setIsDeleting(true);

        try {
            await removeSaved.mutateAsync({
                listingId: listingId
            });
            await queryClient.invalidateQueries({
                queryKey: ['market-listing-saves'],
            });

        } catch (error: unknown) {
            setAlert({
                title: 'Listing Removal Failed',
                message:
                    getApiErrorMessage2(error, 'Please try again in a moment.')
            });
            setIsDeleting(false);
        } finally {
            setIsDeleting(false);
        }
    };

    const updateListingStatuses = async (listingId: string, status: string) => {

        setIsUpdating(true);
        setCurrentItemId(listingId)

        try {
            const resp = await updateListingStatus.mutateAsync({
                listing_ids: [listingId],
                status: status

            });
            await queryClient.invalidateQueries({
                queryKey: ['market-owned-listings'],
            });

            setAlert({
                title: "Listing Status Update",
                message: resp.message,
            });
            setAlertType("success");

        } catch (error) {
            setAlert({
                title: 'Listing creation failed',
                message: getApiErrorMessage2(error, 'Please try again in a moment.'),
            });
            setAlertType("error");
        } finally {
            setIsUpdating(false);
            setCurrentItemId('');
        }
    };

    return (
        <View className="pt-2">
            {listings.map((item) => {
                const thumbnail = item.media?.find((media) => media.is_thumb)
                    ?? item.media?.[0];
                const imageUri = item.thumbnail_url ?? thumbnail?.file;
                const currency = getCurrency('value', item.currency)
                return (
                    <View
                        key={item.id}
                        // onPress={() => onPress?.(item)}
                        // disabled={!onPress}
                        className="flex gap-2 mb-6"
                    >
                        <View className="w-full flex-row gap-3">
                            <TouchableOpacity
                                onPress={() => {
                                    navigation.navigate('SellerMarketListing', { listing: item });
                                }}
                            >
                                <ListingColumnImage
                                    key={`${item.id}:${imageUri ?? ''}`}
                                    uri={imageUri}
                                    width={imageWidth}
                                    height={imageHeight}
                                />
                            </TouchableOpacity>
                            <View className="flex-1 -mt-1">
                                <View className="flex-row items-center justify-between">
                                    <TouchableOpacity
                                        onPress={() => {
                                            navigation.navigate('SellerMarketListing', { listing: item });
                                        }}
                                    >
                                        <Text
                                            className="max-w-[220px] text-white text-xl font-medium"
                                            numberOfLines={2}
                                        >
                                            {item.name}
                                        </Text>
                                        <View className="flex-row items-center justify-start gap-4">
                                            <Text className="text-white/70 text-md font-medium">
                                                {formatMoney(Number(item.price ?? item.price_from), item.currency, currency?.locale)}
                                            </Text>
                                            <View className="flex-row items-center gap-2">
                                                {/* {status === 'published' &&
                                                    <>
                                                        <Text className={`text-white/70 text-md font-medium`}>
                                                            {formatNumber(item.qty)} qty
                                                        </Text>
                                                    </>
                                                } */}

                                                <View className="flex-row">
                                                    <Text className="text-white/70 font-medium mr-3">• </Text>
                                                    {status === 'published' ?
                                                        <Text className="text-[#198754]">
                                                            Available
                                                        </Text>
                                                        : status === 'draft' ?
                                                            <Text className="text-[#ffc107]">
                                                                Draft
                                                            </Text>
                                                            :
                                                            status === 'out-of-stock' ?
                                                                <Text className="text-[#dc3545]">
                                                                    Out of Stock
                                                                </Text>
                                                                :
                                                                <Text className="text-[#0dcaf0]">
                                                                    Sold
                                                                </Text>
                                                    }

                                                </View>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                    {screen === 'seller-listings' &&
                                        <TouchableOpacity
                                            className={`flex items-center justify-center w-12 h-12 rounded-full ${openBottomModal && item.id === currentItemId ? 'bg-primary' : ''}`}
                                            onPress={() => {
                                                setOpenBottomModal(true);
                                                setCurrentItemId(item.id);
                                            }}
                                        >
                                            <Ionicons name="ellipsis-horizontal" size={28} color="#fff" />
                                        </TouchableOpacity>
                                    }
                                </View>
                                {screen === 'seller-listings' &&
                                    <View className="flex-row items-center gap-4 mt-1">
                                        <View className="w-[130px]">

                                            {status === 'published' ?
                                                <GradientButton
                                                    title={isUpdating && (item.id === currentItemId) ? "Marking as sold..." : "Mark as Sold"}
                                                    disabled={isUpdating}
                                                    onPress={() => {
                                                        setOpenConfirm(true);
                                                        setCurrentItemId(item.id);
                                                    }}
                                                    className="w-full rounded-lg"
                                                    textClassName="text-md"
                                                    size="sm"
                                                /> :
                                                <GradientButton
                                                    title={isUpdating && (item.id === currentItemId) ? "Updating..." : "Renew"}
                                                    disabled={isUpdating}
                                                    onPress={() => {
                                                        setOpenConfirm(true);
                                                        setCurrentItemId(item.id);
                                                    }}
                                                    className="w-full rounded-lg"
                                                    textClassName="text-md"
                                                    size="sm"
                                                />}
                                        </View>
                                        <Pressable
                                            accessibilityRole="button"
                                            className="w-[130px] h-11 items-center justify-center rounded-lg bg-gray"
                                            onPress={() => { }}
                                        >
                                            <Text className="font-semibold text-md text-white">Share</Text>
                                        </Pressable>
                                    </View>
                                }

                                {screen === 'saved-listings' &&
                                    <View className="flex-row items-center gap-4 mt-1">
                                        <View className="w-[130px]">

                                            <GradientButton
                                                title={isDeleting && (item.id === currentItemId) ? "Removing..." : "Remove"}
                                                disabled={isDeleting}
                                                onPress={() => {
                                                    setCurrentItemId(item.id);
                                                    handleRemoveSaved(item.id);
                                                }}
                                                className="w-full rounded-lg"
                                                textClassName="text-md"
                                                size="sm"
                                            />
                                        </View>
                                        <Pressable
                                            accessibilityRole="button"
                                            className="w-[130px] h-11 items-center justify-center rounded-lg bg-gray"
                                            onPress={() => { }}
                                        >
                                            <Text className="font-semibold text-md text-white">Send Offer</Text>
                                        </Pressable>
                                    </View>
                                }
                            </View>
                        </View>
                        <BottomSheetModal
                            visible={openBottomModal && item.id === currentItemId}
                            onClose={() => {
                                setOpenBottomModal(false);
                                setCurrentItemId('');
                                setActive('');
                            }}
                            height="50%"
                            backgroundColor="#282626"
                            topRadius={36}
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
                                        navigation.navigate('SellerMarketListing', {
                                            listing: item
                                        })
                                    }}
                                >
                                    <View className="w-14 h-14 items-center justify-center">
                                        <Image
                                            source={EyeDoc}
                                            resizeMode='contain'
                                            className="w-7 h-7"
                                        />
                                    </View>
                                    <Text className="text-white/80 text-md font-bold">View Listing</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    className="flex-row items-center gap-2"
                                    onPress={() => { navigation.navigate('EditMarketListing', { listing: item }) }}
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
                                {item.status !== 'published' &&
                                    <TouchableOpacity
                                        className="flex-row items-center gap-2"
                                        onPress={() => {
                                            setOpenConfirm(true);
                                            setCurrentItemId(item.id);
                                        }}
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
                                    onPress={() => {
                                        setOpenConfirm(true);
                                        setCurrentItemId(item.id);
                                        setStatus2('out-of-stock');
                                    }}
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
                                    onPress={() => { handleDeleteListing(item.id) }}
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
                            visible={openConfirm && item.id === currentItemId}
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
                                        {status2 === 'sold' ?
                                            <Text className="text-md leading-5 text-white">
                                                Are you sure you want to mark this listing as sold?
                                            </Text>
                                            : status2 === 'published' ?
                                                <Text className="text-md leading-5 text-white">
                                                    Are you sure you want to renew this listing?
                                                </Text>
                                                : status2 === 'out-of-stock' ?
                                                    <Text className="text-md leading-5 text-white">
                                                        Are you sure you want to mark this list as out of stock?
                                                    </Text>
                                                    : null}

                                        {status2 === 'sold' ?
                                            <Text className="text-md leading-5 text-white">
                                                Your listing status will be seen as sold
                                                on <Text className="text-primary">Muvie Live</Text>.
                                            </Text>
                                            : status2 === 'published' ?
                                                <Text className="text-md leading-5 text-white">
                                                    Your listing will be visible as available
                                                    on <Text className="text-primary">Muvie Live</Text> instantly.
                                                </Text>
                                                : status2 === 'out-of-stock' ?
                                                    <Text className="text-md leading-5 text-white">
                                                        Your listing will be visible as Out of Stock
                                                        on <Text className="text-primary">Muvie Live</Text>.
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
                                    {status2 === 'sold' ?
                                        <GradientButton
                                            title={isUpdating ? 'Marking as sold...' : 'Mark as Sold'}
                                            disabled={isUpdating}
                                            onPress={() => updateListingStatuses(item.id, status2)}
                                            className={`w-1/2 flex-1 overflow-hidden rounded-xl ${isUpdating ? 'opacity-50' : ''
                                                }`}
                                            size="md"
                                            textClassName="text-lg font-bold"
                                        />
                                        :
                                        status2 === 'published' ?
                                            <GradientButton
                                                title={isUpdating ? 'Renewing listing...' : 'Renew Listing'}
                                                disabled={isUpdating}
                                                onPress={() => updateListingStatuses(item.id, status2)}
                                                className={`w-1/2 flex-1 overflow-hidden rounded-xl ${isUpdating ? 'opacity-50' : ''
                                                    }`}
                                                size="md"
                                                textClassName="text-lg font-bold"
                                            />
                                            : status2 === 'out-of-stock' ?
                                                <GradientButton
                                                    title={isUpdating ? 'Updating...' : 'Mark Out of Stock'}
                                                    disabled={isUpdating}
                                                    onPress={() => updateListingStatuses(item.id, status2)}
                                                    className={`w-1/2 flex-1 overflow-hidden rounded-xl ${isUpdating ? 'opacity-50' : ''
                                                        }`}
                                                    size="md"
                                                    textClassName="text-lg font-bold"
                                                />
                                                : null
                                    }

                                </View>
                            </View>
                        </Modal>
                    </View>
                );
            })}
            <Alert
                visible={alert !== null}
                title={alert?.title}
                message={alert?.message}
                type={alertType}
                showConfirm
                onClose={() => setAlert(null)}
                onConfirm={() => setAlert(null)}
            />
        </View >
    );
};

export default ListingColumn;