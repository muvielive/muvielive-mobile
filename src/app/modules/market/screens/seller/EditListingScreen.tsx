
import React, { useEffect, useMemo, useState } from 'react';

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
import MapLocation from '../../../../../../assets/icons/map-location.png';
import DoorOpen from '../../../../../../assets/icons/door-open.png';
import DoorClosed from '../../../../../../assets/icons/door-closed.png';
import Avatar from '../../../../../../assets/icons/profile-avatar.jpg';

import AppActivityIndicator from '../../../../components/ui/AppActivityIndicator';

import { UserStackParamList } from '../../../../navigation/type';

import {
    useEditListing,
    useLoadChildrenCategoriesNoImage,
    useOwnedListing,
    useParentCategoriesNoImage,
    useListMedia,
    useUploadListingMedias,
} from '../../hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../../auth/store/auth.store';
import { useUserImage } from '../../../user/hooks';
import { capWords, getApiErrorMessage2 } from '../../../../lib/utils';
import FloatingInput from '../../../../components/form/FloatingInput';
import SelectDropdown from '../../../../components/form/SelectDropdown';
import BottomSelectDropdown from '../../../../components/form/BottomSelectDropdown';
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
import { currencies } from '../../../../lib/constants';
import PreviousWorkExperience, {
    WorkExperience,
} from '../../components/PreviousWorkExperience';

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
type CategoryFieldValue = string | string[] | boolean;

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
    const [model, setModel] = useState(
        typeof listing.model === 'string' ? listing.model : '',
    );
    const [currency, setCurrency] = useState(listing.currency || 'NGN');
    const [condition, setCondition] = useState(listing.condition);
    const [availability, setAvailability] = useState(listing.availability ?? '');
    const [catId, setCatId] = useState(listing.category_id);
    const [hasBrand, setHasBrand] = useState(false);
    const [loadedCategories, setLoadedCategories] = useState<Category[]>([]);
    const [categoryFieldValues, setCategoryFieldValues] = useState<
        Record<string, CategoryFieldValue>
    >({});
    const [experiences, setExperiences] = useState<WorkExperience[]>([]);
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
    } = useParentCategoriesNoImage();
    const loadChildrenCategories = useLoadChildrenCategoriesNoImage();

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
                hasBrand: category.has_brand,
                options: (category.children ?? []).map(mapCategoryOption),
            })),
        [categories],
    );

    const categoryById = useMemo(() => {
        const categoryMap = new Map<string, Category>();
        const addCategory = (category: Category) => {
            categoryMap.set(category.id, category);
            category.children?.forEach(addCategory);
        };

        categories.forEach(addCategory);
        loadedCategories.forEach(addCategory);
        return categoryMap;
    }, [categories, loadedCategories]);
    const selectedCategory = categoryById.get(catId);
    const categoryConditions = useMemo(
        () =>
            (selectedCategory?.conditions ?? [])
                .filter(categoryCondition => categoryCondition.is_active)
                .map(categoryCondition => ({
                    label: categoryCondition.name,
                    value: categoryCondition.slug,
                })),
        [selectedCategory],
    );
    const categoryFields = useMemo(
        () =>
            (selectedCategory?.fields ?? [])
                .filter(categoryField => categoryField.is_active && categoryField.field.is_active),
        [selectedCategory],
    );

    useEffect(() => {
        if (selectedCategory?.id !== listing.category_id) {
            return;
        }

        setHasBrand(selectedCategory.has_brand);
        setCategoryFieldValues(current => {
            let changed = false;
            const nextValues = { ...current };

            categoryFields.forEach(({ field, field_id }) => {
                if (Object.prototype.hasOwnProperty.call(nextValues, field_id)) {
                    return;
                }

                const listingValue = listing[field.key];
                if (typeof listingValue === 'string' || typeof listingValue === 'boolean') {
                    nextValues[field_id] = listingValue;
                    changed = true;
                } else if (typeof listingValue === 'number') {
                    nextValues[field_id] = String(listingValue);
                    changed = true;
                } else if (
                    Array.isArray(listingValue) &&
                    listingValue.every(value => typeof value === 'string')
                ) {
                    nextValues[field_id] = listingValue;
                    changed = true;
                }
            });

            return changed ? nextValues : current;
        });
    }, [categoryFields, listing, selectedCategory]);

    const updateCategoryFieldValue = (fieldId: string, value: CategoryFieldValue) => {
        setCategoryFieldValues(current => ({
            ...current,
            [fieldId]: value,
        }));
    };

    const toggleCategoryFieldOption = (
        fieldId: string,
        optionValue: string,
        multiple: boolean,
    ) => {
        setCategoryFieldValues(current => {
            const currentValue = current[fieldId];
            if (!multiple) {
                return {
                    ...current,
                    [fieldId]: currentValue === optionValue ? '' : optionValue,
                };
            }

            const selectedValues = Array.isArray(currentValue) ? currentValue : [];
            return {
                ...current,
                [fieldId]: selectedValues.includes(optionValue)
                    ? selectedValues.filter(value => value !== optionValue)
                    : [...selectedValues, optionValue],
            };
        });
    };

    const loadCategoryOptions = async (option: SelectChild<string>) => {
        const children = await loadChildrenCategories(String(option.value));
        setLoadedCategories(current => {
            const categoriesById = new Map(current.map(category => [category.id, category]));
            children.forEach(category => categoriesById.set(category.id, category));
            return Array.from(categoriesById.values());
        });
        return children.map(mapCategoryOption);
    };

    const handleDeliveryOffer = (offer: boolean) => {
        setOfferDelivery(offer);

        if (!offer) {
            setDelivery('')
        }
    }

    const avatarUri = userAvatar.uri;

    const deliveryOptions: RadioOption<Delivery>[] = [
        {
            label: "Public Meetup",
            value: "meetup",
            description: "Meet at a public location",
            image: MapLocation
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
        catId.length > 0 &&
        categoryFields.every(({ field, field_id }) => {
            if (!field.is_required) {
                return true;
            }

            const value = categoryFieldValues[field_id];
            if (Array.isArray(value)) {
                return value.length > 0;
            }
            if (typeof value === 'boolean') {
                return value;
            }
            return !!value?.trim();
        }) &&
        description.trim().length > 0;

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
            const dynamicFieldValues = categoryFields.reduce<
                Record<string, CategoryFieldValue>
            >((values, categoryField) => {
                const value = categoryFieldValues[categoryField.field_id];
                if (
                    (typeof value === 'string' && value.trim()) ||
                    (Array.isArray(value) && value.length > 0) ||
                    typeof value === 'boolean'
                ) {
                    values[categoryField.field.key] = value;
                }
                return values;
            }, {});
            const updatedListing = await editListing.mutateAsync({
                listingId: listingId,
                category_id: catId,
                name: title.trim(),
                price_from: priceValue,
                price_to: priceValue,
                price:price,
                currency,
                brand: brand.trim(),
                model: model.trim(),
                location: location.trim(),
                description: description.trim(),
                status: 'published',
                type: 'item',
                condition: condition,
                availability: availability,
                run_auto_ads: adsIsEnabled,
                offer_delivery: offerDelivery,
                delivery: offerDelivery ? delivery : null,
                ...dynamicFieldValues,
            });

            if (selectedMedia.length > 0) {
                try {
                    await uploadListingMedias.mutateAsync({
                        listingId: updatedListing.id,
                        media: selectedMedia,
                    });
                    await queryClient.invalidateQueries({
                        queryKey: ['market-listing-media', updatedListing.id],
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
                listing: updatedListing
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
                                        className="h-16 w-16 justify-center rounded-full"
                                    />}
                                <View className="flex gap-1">
                                    <Text className="text-white text-xl font-bold">{capWords(user?.name)}</Text>
                                    <Text className="text-white/50">Listing on Muvie Live Marketplace</Text>
                                </View>
                            </View>

                            <View className="flex-1 items-center justify-center gap-2">
                                <ListingMediaPicker
                                    media={selectedMedia}
                                    maxMedia={10}
                                    onAdd={() => setVisible(true)}
                                    onRemove={removeMedia}
                                    existingMedia={existingMedia ?? []}
                                    isExistingMediaLoading={isExistingMediaLoading}
                                    isExistingMediaError={isExistingMediaError}
                                    existingMediaError={existingMediaError}
                                    refetchExistingMedia={refetchExistingMedia}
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

                                <SearchableGroupedSelect
                                    groups={categoryOptions}
                                    value={catId}
                                    onChange={value => {
                                        const nextCategoryId = value ?? '';
                                        const nextCategory = categoryById.get(nextCategoryId);
                                        setCatId(nextCategoryId);
                                        setHasBrand(nextCategory?.has_brand ?? false);
                                        if (nextCategoryId !== catId) {
                                            setCondition('');
                                            setCategoryFieldValues({});
                                            if (nextCategory && !nextCategory.has_brand) {
                                                setBrand('');
                                                setModel('');
                                            }
                                        }
                                    }}
                                    placeholder="Category"
                                    searchPlaceholder="Search categories..."
                                    required={true}
                                    triggerClassName="p-3.5"
                                    loadGroupOptions={loadCategoryOptions}
                                    parentClickable={false}
                                    loadingText="Loading categories..."
                                />
                                {(hasBrand || Boolean(brand)) && (
                                    <>
                                        <FloatingInput
                                            label="Brand"
                                            required
                                            value={brand}
                                            onChangeText={setBrand}
                                            containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                            inputClassName='px-4 text-base text-white'
                                        />
                                        {hasBrand && (
                                            <FloatingInput
                                                label="Model"
                                                required
                                                value={model}
                                                onChangeText={setModel}
                                                containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                                inputClassName='px-4 text-base text-white'
                                            />
                                        )}
                                    </>
                                )}

                                {categoryFields.map(categoryField => {
                                    const field = categoryField.field;
                                    const fieldId = categoryField.field_id;
                                    const value = categoryFieldValues[fieldId];
                                    const fieldType = field.type.toLowerCase();
                                    const options = (field.options ?? [])
                                        .filter(option => option.is_active)
                                        .map(option => ({
                                            label: option.label,
                                            value: option.value,
                                        }));

                                    if (
                                        fieldType === 'checkbox' &&
                                        (field.options?.length ?? 0) > 0
                                    ) {
                                        const selectedValues = Array.isArray(value)
                                            ? value
                                            : typeof value === 'string' && value
                                                ? [value]
                                                : [];
                                        return (
                                            <View key={categoryField.id} className="gap-2">
                                                <Text className="text-sm font-semibold text-white">
                                                    {field.name}
                                                    {field.is_required && <Text className="text-red-500"> *</Text>}
                                                </Text>
                                                {options.map(option => {
                                                    const selected = selectedValues.includes(option.value);
                                                    return (
                                                        <Pressable
                                                            key={option.value}
                                                            accessibilityRole="checkbox"
                                                            accessibilityLabel={option.label}
                                                            accessibilityState={{ checked: selected }}
                                                            onPress={() =>
                                                                toggleCategoryFieldOption(
                                                                    fieldId,
                                                                    option.value,
                                                                    field.is_multiple,
                                                                )
                                                            }
                                                            className="flex-row items-center gap-3 py-2"
                                                        >
                                                            <Ionicons
                                                                name={selected ? 'checkbox' : 'square-outline'}
                                                                size={22}
                                                                color={selected ? '#EF233C' : '#FFFFFF'}
                                                            />
                                                            <Text className="text-white">{option.label}</Text>
                                                        </Pressable>
                                                    );
                                                })}
                                                {options.length === 0 && (
                                                    <Text className="text-sm text-white/50">
                                                        No options available
                                                    </Text>
                                                )}
                                            </View>
                                        );
                                    }

                                    if (fieldType === 'checkbox') {
                                        return (
                                            <Pressable
                                                key={categoryField.id}
                                                accessibilityRole="checkbox"
                                                accessibilityLabel={field.name}
                                                accessibilityState={{ checked: value === true }}
                                                onPress={() =>
                                                    updateCategoryFieldValue(fieldId, value !== true)
                                                }
                                                className="flex-row items-center gap-3 rounded-xl bg-gray p-4"
                                            >
                                                <Ionicons
                                                    name={value === true ? 'checkbox' : 'square-outline'}
                                                    size={22}
                                                    color={value === true ? '#EF233C' : '#FFFFFF'}
                                                />
                                                <Text className="flex-1 text-white">
                                                    {field.name}
                                                    {field.is_required && <Text className="text-red-500"> *</Text>}
                                                </Text>
                                            </Pressable>
                                        );
                                    }

                                    if (fieldType === 'boolean' || fieldType === 'toggle') {
                                        return (
                                            <View
                                                key={categoryField.id}
                                                className="flex-row items-center justify-between rounded-xl bg-gray p-4"
                                            >
                                                <Text className="flex-1 text-white">
                                                    {field.name}
                                                    {field.is_required && <Text className="text-red-500"> *</Text>}
                                                </Text>
                                                <Toggle
                                                    value={value === true}
                                                    onValueChange={checked =>
                                                        updateCategoryFieldValue(fieldId, checked)
                                                    }
                                                    size="sm"
                                                />
                                            </View>
                                        );
                                    }

                                    if (fieldType === 'select') {
                                        if (field.is_multiple) {
                                            return (
                                                <BottomSelectDropdown
                                                    key={categoryField.id}
                                                    placeholder={field.name}
                                                    modalTitle={`Select ${field.name}`}
                                                    required={field.is_required}
                                                    disabled={options.length === 0}
                                                    options={options}
                                                    value={Array.isArray(value) ? value : []}
                                                    onChange={selectedValues =>
                                                        updateCategoryFieldValue(fieldId, selectedValues)
                                                    }
                                                    searchable={options.length > 6}
                                                    emptyMessage="No options available"
                                                    containerClass="w-full"
                                                    triggerClass="bg-gray p-3.5"
                                                    multiple
                                                />
                                            );
                                        }

                                        return (
                                            <BottomSelectDropdown
                                                key={categoryField.id}
                                                placeholder={field.name}
                                                modalTitle={`Select ${field.name}`}
                                                required={field.is_required}
                                                disabled={options.length === 0}
                                                options={options}
                                                value={typeof value === 'string' ? value : ''}
                                                onChange={selectedValue =>
                                                    updateCategoryFieldValue(fieldId, selectedValue)
                                                }
                                                searchable={options.length > 6}
                                                emptyMessage="No options available"
                                                containerClass="w-full"
                                                triggerClass="bg-gray p-3.5"
                                                showFooter={false}
                                            />
                                        );
                                    }

                                    if (fieldType === 'radio') {
                                        return (
                                            <RadioInput
                                                key={categoryField.id}
                                                label={field.name}
                                                required={field.is_required}
                                                value={typeof value === 'string' ? value : null}
                                                options={options}
                                                onChange={selectedValue =>
                                                    updateCategoryFieldValue(fieldId, selectedValue)
                                                }
                                                labelClass="text-base font-semibold text-white"
                                            />
                                        );
                                    }

                                    if (fieldType === 'textarea') {
                                        return (
                                            <FloatingTextarea
                                                key={categoryField.id}
                                                label={field.name}
                                                required={field.is_required}
                                                value={typeof value === 'string' ? value : ''}
                                                onChangeText={text =>
                                                    updateCategoryFieldValue(fieldId, text)
                                                }
                                                containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                                inputClassName="p-4 text-base text-white"
                                            />
                                        );
                                    }

                                    return (
                                        <React.Fragment key={categoryField.id}>
                                            <FloatingInput
                                                label={field.name}
                                                placeholder={field.placeholder}
                                                required={field.is_required}
                                                keyboardType={
                                                    fieldType === 'number'
                                                        ? 'decimal-pad'
                                                        : fieldType === 'numeric'
                                                            ? 'numeric'
                                                            : 'default'
                                                }
                                                value={typeof value === 'string' ? value : ''}
                                                onChangeText={text =>
                                                    updateCategoryFieldValue(fieldId, text)
                                                }
                                                containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                                inputClassName='px-4 text-base text-white'
                                            />
                                            {field.is_money && (
                                                <BottomSelectDropdown
                                                    placeholder="Currency"
                                                    modalTitle="Select currency"
                                                    options={currencies}
                                                    value={currency}
                                                    onChange={setCurrency}
                                                    searchable={false}
                                                    containerClass="w-full"
                                                    triggerClass="bg-gray p-3.5"
                                                    showFooter={false}
                                                />
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                                {catId && categoryConditions.length > 0 && (
                                    <BottomSelectDropdown
                                        placeholder="Condition"
                                        modalTitle="Select condition"
                                        required
                                        options={categoryConditions}
                                        value={condition}
                                        onChange={setCondition}
                                        searchable={false}
                                        containerClass="w-full"
                                        triggerClass="bg-gray p-3.5"
                                        showFooter={false}
                                    />
                                )}
                                <FloatingTextarea
                                    label="Description"
                                    required={true}
                                    value={description}
                                    onChangeText={setDescription}
                                    containerClassName="w-full bg-black border border-white/70 bg-gray rounded-xl py-2"
                                    inputClassName='p-4 text-base text-white'
                                />

                                {catId && selectedCategory?.type === 'cv' && (
                                    <PreviousWorkExperience
                                        value={experiences}
                                        onChange={setExperiences}
                                        maxItems={10}
                                    />
                                )}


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
                                {catId && selectedCategory?.type !== 'job' && (
                                    <View className="rounded-xl mt-2 p-4 gap-4">
                                        <View className="flex-row items-center justify-between">
                                            <Text className="text-white text-lg font-bold">
                                                Offer Delivery
                                            </Text>

                                            <Toggle
                                                value={offerDelivery}
                                                onValueChange={handleDeliveryOffer}
                                                size="md"
                                            />
                                        </View>

                                        {offerDelivery && (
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
                                        )}
                                    </View>
                                )}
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
