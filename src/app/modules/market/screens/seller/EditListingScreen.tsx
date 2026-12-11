
import React, { useMemo, useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    FlatList,
    View,
    Text,
    Image,
    TouchableOpacity,
    Pressable,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import Speaker from '../../../../../../assets/icons/speaker.png';
import Map from '../../../../../../assets/icons/map-location.png';
import DoorOpen from '../../../../../../assets/icons/door-open.png';
import DoorClosed from '../../../../../../assets/icons/door-closed.png';
import Avatar from '../../../../../../assets/icons/profile-avatar.jpg';

import AppActivityIndicator from '../../../../components/ui/AppActivityIndicator';

import { UserStackParamList } from '../../../../navigation/type';

import {
    useCreateListing,
    useEditListing,
    useLoadChildrenCategories,
    useOwnedListing,
    useParentCategories,
    useListMedia,
    useUploadListingMedias,
} from '../../hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../auth/store/auth.store';
import { useUserImage } from '../../../user/hooks';
import { capWords, getApiErrorMessage2 } from '../../../../lib/utils';
import FloatingInput from '../../../../components/form/FloatingInput';
import SelectDropdown from '../../../../components/form/SelectDropdown';
import {
    SearchableGroupedSelect,
    type SelectChild,
} from '../../../../components/form/SearchableGroupedSelect';
import FloatingTextarea from '../../../../components/form/FloatingTextarea';
import Toggle from '../../../../components/form/Toggle';
import type { Category } from '../../api/market.types';
import RadioInput, { RadioOption } from '../../../../components/form/RadioInput';
import ListingMediaPicker from '../../components/ListingMediaPicker';
import ListingMediaModal from '../../components/ListingMediaModal';
import { useListingMedia } from '../../hooks/useListingMedia';
import Modal from '../../../../components/ui/Modal';
import GradientButton from '../../../../components/ui/GradientButton';
import Alert from '../../../../components/ui/Alert';
import { useQueryClient } from '@tanstack/react-query';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

const mapCategoryOption = (category: Category): SelectChild<string> => ({
    label: category.name,
    value: category.id,
    description: category.description,
    ...(category.children?.length
        ? { options: category.children.map(mapCategoryOption) }
        : {}),
});

type Delivery = "meetup" | "pick-up" | "drop-off";

export function EditListingScreen({
    route,
}: NativeStackScreenProps<UserStackParamList, 'EditMarketListing'>) {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<HomeNavigationProp>();
    const initialListing = route.params.listing;

    const queryClient = useQueryClient();

    const {
        listing: refreshedListing,
        refetch: refetchListing,
        isLoading2: isListingLoading,
    } = useOwnedListing(initialListing.id);

    const listing = refreshedListing ?? initialListing;
    const {
        media: existingMedia,
        isLoading: isExistingMediaLoading,
        isError: isExistingMediaError,
        error: existingMediaError,
        refetch: refetchExistingMedia,
    } = useListMedia(listing.id);
    const user = useAuthStore(state => state.user);
    const userAvatar = useUserImage('avatar');
    const [title, setTitle] = useState(listing.name);
    const [price, setPrice] = useState(listing.price_from);
    const [brand, setBrand] = useState(listing.brand ?? '');
    const [condition, setCondition] = useState(listing.condition);
    const [availability, setAvailability] = useState(listing.availability ?? '');
    const [catId, setCatId] = useState(listing.category_id);
    const [description, setDescription] = useState(listing.description ?? '');
    const [location, setLocation] = useState(listing?.location)
    const [adsIsEnabled, setAdIsEnabled] = useState(listing.run_auto_ads ?? false);
    const [offerDelivery, setOfferDelivery] = useState(listing.delivery_method ? true : false);
    const [delivery, setDelivery] = useState(listing.delivery_method ?? '');
    const [visible, setVisible] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [submittingStatus, setSubmittingStatus] = useState<'draft' | 'published' | null>(null);
    const [alert, setAlert] = useState<{ title: string; message: string } | null>(
        null,
    );
    const [alertType, setAlertType] = useState('');

    const {
        categories,
        isLoading,
        isError,
    } = useParentCategories();
    const loadChildrenCategories = useLoadChildrenCategories();

    const {
        media: selectedMedia,
        isPicking,
        takePhoto,
        recordVideo,
        chooseFromGallery,
        removeMedia,
    } = useListingMedia();
    const editListing = useEditListing();
    const uploadListingMedias = useUploadListingMedias();

    const categoryOptions = useMemo(
        () =>
            categories.map((category) => ({
                label: category.name,
                value: category.id,
                options: (category.children ?? []).map(mapCategoryOption),
            })),
        [categories],
    );

    const handleDeliveryOffer = (offer: boolean) => {
        setOfferDelivery(offer);

        if (!offer) {
            setDelivery('')
        }
    }

    const avatarUri = userAvatar.uri;
    const conditions = [
        { label: "New", value: "new" },
        { label: "Used", value: "used" },
        { label: "UK-Used", value: "uk-used" },
        { label: "Neatly-Used", value: "neatly-used" },
        { label: "Refurbished", value: "refurbished" },
        { label: "Used-With Defect", value: "used-with-defect" },
        { label: "Scrap & Parts", value: "scrap" },
    ];
    const availabilities = [
        { label: "List as Described", value: "As Described" },
        { label: "List as Single Item", value: "Single Item" },
        { label: "List as Dozen Price", value: "Dozen price" },
        { label: "List as Bulk Price", value: "Bulk price" },
    ];

    const deliveryOptions: RadioOption<Delivery>[] = [
        {
            label: "Public Meetup",
            value: "meetup",
            description: "Meet at a public location",
            image: Map
        },
        {
            label: "Door Pick-up",
            value: "pick-up",
            description: "Buyer picks up at your door",
            image: DoorOpen
        },
        {
            label: "Door Drop-off",
            value: "drop-off",
            description: "You drop off at your buyer's door",
            image: DoorClosed
        },
    ];

    const priceValue = Number(price);
    const canSubmit =
        title.trim().length > 0 &&
        Number.isFinite(priceValue) &&
        priceValue > 0 &&
        catId.length > 0 &&
        condition.length > 0 &&
        description.trim().length > 0 &&
        location.trim().length > 0;

    const handlePublish = async () => {
        if (!canSubmit || isSubmitting) {
            return;
        }

        setOpenConfirm(true);
    }

    const handleSubmit = async (listingId: string) => {
        if (!canSubmit || isSubmitting) {
            return;
        }

        setIsSubmitting(true);

        try {
            const listing = await editListing.mutateAsync({
                listingId: listingId,
                category_id: catId,
                name: title.trim(),
                price_from: priceValue,
                price_to: priceValue,
                currency: 'NGN',
                brand: brand.trim(),
                location: location.trim(),
                description: description.trim(),
                status: 'published',
                type: 'item',
                condition: condition,
                availability: availability,
                run_auto_ads: adsIsEnabled,
                offer_delivery: offerDelivery,
                delivery: offerDelivery ? delivery : null,

            });

            if (selectedMedia.length > 0) {
                try {
                    await uploadListingMedias.mutateAsync({
                        listingId: listing.id,
                        media: selectedMedia,
                    });
                    await queryClient.invalidateQueries({
                        queryKey: ['market-listing-media', listing.id],
                    });
                } catch (error) {

                    setAlert({
                        title: 'Listing Updated',
                        message: `Your listing has been updated, but its photos or videos could not be uploaded. ${getApiErrorMessage2(error, 'Please try again later.')}`,
                    });
                    setAlertType("warning");
                    return;
                }
            }


            await refetchListing();

            // await queryClient.invalidateQueries({
            //     queryKey: ['market-owned-listings'],
            // });

            setAlert({
                title: "Listing Updated",
                message: `Your listing has been successfully updated.`,
            });

            setAlertType('success')

            navigation.navigate('SellerMarketListing', {
                listing: listing
            })
            return;
        } catch (error) {
            setAlert({
                title: 'Listing creation failed',
                message: getApiErrorMessage2(error, 'Please try again in a moment.'),
            });
            setAlertType("error");
        } finally {
            setIsSubmitting(false);
            setSubmittingStatus(null);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">
            <View
                className="flex-row flex-nowrap items-center justify-between border-b border-white/20 my-6"
                style={{
                    paddingTop: insets.top + 24,
                    position: 'relative',
                }}
            >
                <TouchableOpacity
                    className="absolute left-0 h-12 w-12 items-center justify-center rounded-full bg-neutral-900"
                    activeOpacity={0.8}
                    onPress={() => navigation.goBack()}
                    style={{
                        position: 'absolute',
                        left: 0,
                    }}
                >
                    <Ionicons name="chevron-back" size={30} color="#fff" />
                </TouchableOpacity>
                <View className={`absolute left-20`}>
                    <Text
                        className="text-white text-2xl font-semibold"
                    >
                        Edit Listing
                    </Text>
                </View>


                <TouchableOpacity
                    className={`absolute right-0 h-11 w-40 items-center justify-center rounded-xl ${canSubmit && !isSubmitting ? 'bg-primary' : 'bg-white/30'}`}
                    activeOpacity={0.8}
                    disabled={!canSubmit || isSubmitting}
                    onPress={() => handleSubmit(listing.id)}
                >
                    <Text className="text-white text-xl font-bold">
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <View className="flex-1 bg-black px-2 mb-22">
                    {isLoading ? (
                        <AppActivityIndicator
                            visible={isLoading}
                            size="large"
                            color="#EF233C"
                            message="Loading categories..."
                            fullScreen={true}
                        />
                    ) : isError ? (
                        <View className="items-center px-8 py-16">
                            <Text className="text-center text-lg text-neutral-400">
                                Could not load categories. Please try again.
                            </Text>
                        </View>
                    ) :
                        <View className="flex-1 bg-black px-2 mb-32 gap-4">
                            <View className="flex-row items-center justify-start gap-4">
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
                            </View>

                            <View className="flex-1 items-center justify-center gap-2">
                                <View className="w-full gap-2">
                                    <Text className="text-white text-base font-semibold">
                                        Existing photos and videos
                                    </Text>
                                    {isExistingMediaLoading ? (
                                        <Text className="text-white/70">
                                            Loading existing media...
                                        </Text>
                                    ) : isExistingMediaError ? (
                                        <View className="flex-row items-center gap-2">
                                            <Text className="flex-1 text-red-400">
                                                {existingMediaError instanceof Error
                                                    ? existingMediaError.message
                                                    : 'Could not load existing media.'}
                                            </Text>
                                            <TouchableOpacity
                                                onPress={() => refetchExistingMedia()}
                                                accessibilityRole="button"
                                            >
                                                <Text className="text-primary">Retry</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ) : existingMedia.length > 0 ? (
                                        <FlatList
                                            horizontal
                                            data={existingMedia}
                                            keyExtractor={item => item.media_id}
                                            showsHorizontalScrollIndicator={false}
                                            renderItem={({ item }) => {
                                                const isVideo = item.media_type
                                                    .toLowerCase()
                                                    .startsWith('video');

                                                return (
                                                    <View className="relative mr-3 h-28 w-28">
                                                        {isVideo ? (
                                                            <View className="h-full w-full items-center justify-center rounded-xl bg-neutral-800">
                                                                <Ionicons
                                                                    name="videocam"
                                                                    size={36}
                                                                    color="#fff"
                                                                />
                                                                <Text className="mt-2 text-xs font-semibold text-white">
                                                                    VIDEO
                                                                </Text>
                                                            </View>
                                                        ) : (
                                                            <Image
                                                                source={{ uri: item.media_url }}
                                                                resizeMode="cover"
                                                                className="h-full w-full rounded-xl bg-neutral-800"
                                                            />
                                                        )}
                                                        {item.is_thumbnail && (
                                                            <View className="absolute bottom-1 left-1 rounded-md bg-primary px-2 py-1">
                                                                <Text className="text-[9px] font-bold text-white">
                                                                    COVER
                                                                </Text>
                                                            </View>
                                                        )}
                                                    </View>
                                                );
                                            }}
                                        />
                                    ) : (
                                        <Text className="text-white/70">
                                            This listing has no existing media.
                                        </Text>
                                    )}
                                </View>
                                <ListingMediaPicker
                                    media={selectedMedia}
                                    maxMedia={10}
                                    onAdd={() => setVisible(true)}
                                    onRemove={removeMedia}
                                />
                            </View>
                            <View className="flex gap-4">

                                <FloatingInput
                                    label="Title"
                                    required={true}
                                    value={title}
                                    onChangeText={setTitle}
                                    containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                    inputClassName='p-4 text-base text-white'
                                />
                                <FloatingInput
                                    label="Price"
                                    required={true}
                                    value={price}
                                    onChangeText={setPrice}
                                    containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                    inputClassName='p-4 text-base text-white'
                                />

                                <FloatingInput
                                    label="Brand"
                                    required={false}
                                    value={brand}
                                    onChangeText={setBrand}
                                    containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                    inputClassName='p-4 text-base text-white'
                                />

                                <SearchableGroupedSelect
                                    groups={categoryOptions}
                                    value={catId}
                                    onChange={(value) => setCatId(value ?? '')}
                                    placeholder="Category"
                                    searchPlaceholder="Search categories..."
                                    required={true}
                                    triggerClassName="p-3.5"
                                    loadGroupOptions={async option =>
                                        (await loadChildrenCategories(
                                            String(option.value),
                                        )).map(mapCategoryOption)
                                    }
                                />
                                <SelectDropdown
                                    placeholder="Conditions"
                                    modalTitle="Select condition"
                                    required={true}
                                    options={conditions}
                                    value={condition}
                                    onChange={(selectedCondition) => {
                                        setCondition(selectedCondition);
                                    }}
                                    searchable={false}
                                    containerClass="w-full"
                                    triggerClass="bg-gray p-3.5"
                                    showFooter={false}
                                />
                                <FloatingTextarea
                                    label="Description"
                                    required={true}
                                    value={description}
                                    onChangeText={setDescription}
                                    containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                    inputClassName='p-4 text-base text-white'
                                />
                                <FloatingInput
                                    label="Location"
                                    required={true}
                                    value={location ?? ''}
                                    onChangeText={setLocation}
                                    containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                    inputClassName='p-4 text-base text-white'
                                />

                                <SelectDropdown
                                    placeholder="Availability"
                                    modalTitle="Select availability"
                                    options={availabilities}
                                    value={availability}
                                    onChange={(selectedAvailability) => {
                                        setAvailability(selectedAvailability);
                                    }}
                                    searchable={false}
                                    containerClass="w-full"
                                    triggerClass="bg-gray p-3.5"
                                    showFooter={false}
                                    modalPosition="auto"
                                />

                                <View className="bg-gray rounded-xl mt-2 p-4 gap-3">
                                    <View className="flex-row items-center justify-between">
                                        <View className="flex-row items-center justify-start gap-2">
                                            <Text className="text-white text-md font-bold">
                                                Run Auto Ads
                                            </Text>
                                            <Image
                                                source={Speaker}
                                                resizeMode="contain"
                                                className="h-8 w-8 justify-center"
                                            />
                                        </View>
                                        <Toggle
                                            value={adsIsEnabled}
                                            onValueChange={setAdIsEnabled}
                                            size="md"
                                        />

                                    </View>
                                    <Text className="text-white">
                                        Sell faster with Muvie Live marketplace auto free ads, whether you are listing
                                        everyday items, trending electronics or exclusive gear, getting your product in front of
                                        every buyer quickly is the key to closing sales.
                                    </Text>
                                </View>
                                <View className="rounded-xl mt-2 p-4 gap-4">
                                    <View className="flex-row items-center justify-between">
                                        <Text className="text-white text-lg font-bold">
                                            Offer Delivery
                                        </Text>

                                        <Toggle
                                            value={offerDelivery}
                                            onValueChange={(offer) => {
                                                handleDeliveryOffer(offer);
                                            }}
                                            size="md"
                                        />

                                    </View>
                                    {offerDelivery &&
                                        <View className="gap-4">
                                            <View className="gap-2">
                                                <Text className="text-white">Meet Preferences</Text>
                                                <Text className="text-white">
                                                    Sell faster with Muvie Live marketplace auto free ads, whether you are listing
                                                    everyday items, trending electronics or exclusive gear, getting your product in front of
                                                    every buyer quickly is the key to closing sales.
                                                </Text>
                                            </View>
                                            <View className="gap-2">
                                                <RadioInput
                                                    value={delivery}
                                                    options={deliveryOptions}
                                                    onChange={setDelivery}
                                                    circlePosition="right"
                                                    labelClass="text-white text-xl font-bold"
                                                    descClass="text-white/50"
                                                />
                                            </View>
                                        </View>
                                    }
                                </View>
                                <View className="gap-2 mt-3">
                                    <Text className="text-white">
                                        <Text className="text-primary">Muvie Live Marketplace</Text> items are public and can be
                                        seen by anyone on or off Muvie Live.
                                    </Text>
                                    <Text className="text-white">
                                        All listings go through a quick standard review when
                                        published to make sure that they follow our <Text className="text-primary">Commerce
                                            policies</Text> before they are visible to others.
                                    </Text>
                                    <Text className="text-white">
                                        Items such as hard drugs, weapons, counterfeits and
                                        more are not allowed.
                                    </Text>
                                    <Text className="text-white">
                                        <Text className="text-primary">At Muvie Live Marketplace</Text>, treating buyers with respect,
                                        honesty, and prompt service is essential to maintaining
                                        a safe trustworthy environment. <Text className="text-primary">Violating basic customer
                                            care standards</Text> damages community trust and exposes
                                        your merchant account to formal buyer reports, warnings,
                                        suspension, or permanent account expulsion.
                                    </Text>
                                    <Text className="text-white">
                                        <Text className="text-primary mb-2">Muvie Live Marketplace listings must not discriminate.</Text>
                                        Types of discriminatory preferences that aren't allowed
                                        include, but aren't limited to these categories: Race or
                                        colour. National origin. Religion. Sex or gender. Presence
                                        of children. Disability. Marital status.
                                    </Text>
                                </View>
                            </View>
                        </View>
                    }
                </View>
            </ScrollView>
            <ListingMediaModal
                visible={visible}
                onClose={() => setVisible(false)}
                onTakePhoto={() => {
                    setVisible(false);
                    takePhoto();
                }}
                onRecordVideo={() => {
                    setVisible(false);
                    recordVideo();
                }}
                onChooseGallery={() => {
                    setVisible(false);
                    chooseFromGallery();
                }}
                disabled={isPicking}
            />
            <Modal
                visible={openConfirm}
                onClose={() => {
                    !isSubmitting ?
                        setOpenConfirm(false)
                        : {}
                }}
                position="top"
                height="25%"
                backgroundColor="#1C1C1E"
                backdropOpacity={0}
                spaceUp={150}
            >
                <View className="flex-1 px-4">
                    <View className="mt-5 items-start">
                        <View className="flex gap-6 mb-4">
                            <Text className="text-md leading-5 text-white">
                                You can save your listing to draft or publish directly.
                            </Text>

                            <Text className="text-md leading-5 text-white">
                                When publish directly, your listing will be visible
                                on <Text className="text-primary">Muvie Live</Text> instantly.
                            </Text>
                        </View>
                    </View>
                    <View className="flex-row items-center justify-center gap-3 mt-2">
                        <Pressable
                            accessibilityRole="button"
                            className={`w-1/2 h-14 items-center justify-center rounded-xl bg-white text-black ${isSubmitting || !canSubmit ? 'opacity-50' : ''
                                }`}
                            disabled={isSubmitting || !canSubmit}
                            onPress={() => handleSubmit('draft')}
                        >
                            <Text className="font-bold text-base text-black">
                                {isSubmitting && submittingStatus === 'draft' ? 'Saving to Draft' : 'Save to Draft'}
                            </Text>
                        </Pressable>
                        <GradientButton
                            title={`${isSubmitting && submittingStatus === 'published' ? 'Publishing...' : 'Publish'}`}
                            disabled={isSubmitting || !canSubmit}
                            onPress={() => handleSubmit('published')}
                            className={`w-1/2 flex-1 overflow-hidden rounded-xl ${isSubmitting || !canSubmit ? 'opacity-50' : ''
                                }`}
                            size="md"
                            textClassName="text-base font-bold"
                        />
                    </View>
                </View>
            </Modal>
            <Alert
                visible={alert !== null}
                title={alert?.title}
                message={alert?.message}
                type={alertType}
                showConfirm
                onClose={() => setAlert(null)}
                onConfirm={() => setAlert(null)}
            />
        </SafeAreaView>
    );
}
