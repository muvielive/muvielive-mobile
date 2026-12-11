
import React, { useEffect, useMemo, useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Modal as RNModal,
    Pressable,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import Modal from '../../../components/ui/Modal';
import { shortNumber } from '../../../lib/utils';
import GradientButton from '../../../components/ui/GradientButton';
import SearchInput from '../../../components/form/SearchInput';

export interface FilterOption {
    label: string;
    value: string;
    count?: number;
    brand?: string;
}

export interface PriceFilterValue {
    min: string;
    max: string;
}

export type FilterValues = Record<
    string,
    string | string[] | PriceFilterValue
>;

interface BaseFilter {
    key: string;
    label: string;
}

export interface PriceFilter extends BaseFilter {
    type: 'price';
    currency?: string;
    suggestions?: number[];
}

export interface OptionsFilter extends BaseFilter {
    type: 'options';
    options: FilterOption[];
    selectionMode?: 'single' | 'multiple';
}

export interface LocationFilter extends BaseFilter {
    type: 'location';
    options?: FilterOption[];
    onUseCurrentLocation?: () => Promise<string | null>;
}

export type FilterDefinition =
    | PriceFilter
    | OptionsFilter
    | LocationFilter;

interface Props {
    visible: boolean;
    onClose: () => void;
    filters: FilterDefinition[];
    value?: FilterValues;
    onApply: (filters: FilterValues) => void;
    onReset?: () => void;
    showItemCount?: number;
}

type ActiveFilter = FilterDefinition | null;

const RED = '#EF233C';
const BG = '#1C1C1E';

const createDefaultValues = (
    filters: FilterDefinition[],
): FilterValues => {
    const values: FilterValues = {};

    filters.forEach(filter => {
        if (filter.type === 'price') {
            values[filter.key] = { min: '', max: '' };
        } else if (
            filter.type === 'options' &&
            filter.selectionMode === 'multiple'
        ) {
            values[filter.key] = [];
        } else {
            values[filter.key] = '';
        }
    });

    return values;
};

const isPriceValue = (
    value: FilterValues[string] | undefined,
): value is PriceFilterValue => {
    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value)
    );
};

const sanitizePrice = (value: string) => value.replace(/[^0-9]/g, '');

const formatPrice = (value: string) => {
    if (!value) return '';

    return Number(value).toLocaleString('en-NG');
};

const getSummary = (filter: FilterDefinition, value: FilterValues[string] | undefined) => {
    if (filter.type === 'price') {
        const price = isPriceValue(value) ? value : null;

        if (!price?.min && !price?.max) return 'Any';

        if (price.min && price.max) {
            return `${formatPrice(price.min)} - ${formatPrice(price.max)}`;
        }

        if (price.min) return `From ${formatPrice(price.min)}`;

        return `Up to ${formatPrice(price.max)}`;
    }

    if (Array.isArray(value)) {
        if (!value.length) return 'Any';

        return value
            .map(item => {
                if (filter.type !== 'options') return item;

                return (
                    filter.options.find(option => option.value === item)
                        ?.label || item
                );
            })
            .join(', ');
    }

    if (typeof value !== 'string' || !value) return 'Any';

    if (filter.type === 'options') {
        return (
            filter.options.find(option => option.value === value)
                ?.label || value
        );
    }

    if (filter.type === 'location') {
        if (value === 'current_location') return 'My Location';

        return (
            filter.options?.find(option => option.value === value)
                ?.label || value
        );
    }

    return 'Any';
};

const ListingFilters: React.FC<Props> = ({
    visible,
    onClose,
    filters,
    value = {},
    onApply,
    onReset,
    showItemCount,
}) => {
    const [draft, setDraft] = useState<FilterValues>({});

    const [activeFilter, setActiveFilter] =
        useState<ActiveFilter>(null);

    // Price
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    // Location
    const [locationSearch, setLocationSearch] = useState('');
    const [locationValue, setLocationValue] = useState('');
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [canFilter, setCanFilter] = useState(false);

    const [optionsSearch, setOptionsSearch] = useState('');

    // Initialize draft whenever the main sheet opens.
    useEffect(() => {
        if (visible) {
            setDraft({
                ...createDefaultValues(filters),
                ...value,
            });

            setActiveFilter(null);
        }
    }, [visible]);

    const updateFilter = (
        key: string,
        newValue: FilterValues[string],
    ) => {
        setDraft(previous => ({
            ...previous,
            [key]: newValue,
        }));

        setCanFilter(true);
    };

    // Open individual filter.
    const openFilter = (filter: FilterDefinition) => {
        setActiveFilter(filter);

        if (filter.type === 'options') {
            setOptionsSearch('');
        }

        if (filter.type === 'price') {
            const current = draft[filter.key];

            setMinPrice(
                isPriceValue(current) ? current.min : '',
            );

            setMaxPrice(
                isPriceValue(current) ? current.max : '',
            );
        }

        if (filter.type === 'location') {
            const current = draft[filter.key];

            setLocationValue(
                typeof current === 'string' ? current : '',
            );

            setLocationSearch('');
        }
    };

    const closeSubFilter = () => {
        setActiveFilter(null);
    };

    // Save price.
    const savePrice = () => {
        if (Number(minPrice) > Number(maxPrice) && minPrice && maxPrice) {
            return;
        }

        if (activeFilter?.type !== 'price') return;

        updateFilter(activeFilter.key, {
            min: minPrice,
            max: maxPrice,
        });

        closeSubFilter();
    };

    // Options selection.
    const selectOption = (
        filter: OptionsFilter,
        option: FilterOption,
    ) => {
        const current = draft[filter.key];

        if (filter.selectionMode === 'multiple') {
            const selected = Array.isArray(current) ? current : [];

            const updated = selected.includes(option.value)
                ? selected.filter(item => item !== option.value)
                : [...selected, option.value];

            updateFilter(filter.key, updated);
            return;
        }

        updateFilter(
            filter.key,
            current === option.value ? '' : option.value,
        );
    };

    // Location search.
    const filteredLocations = useMemo(() => {
        if (activeFilter?.type !== 'location') return [];

        return (activeFilter.options || []).filter(option =>
            option.label
                .toLowerCase()
                .includes(locationSearch.toLowerCase()),
        );
    }, [activeFilter, locationSearch]);

    const useCurrentLocation = async () => {
        if (activeFilter?.type !== 'location') return;

        if (!activeFilter.onUseCurrentLocation) return;

        try {
            setLoadingLocation(true);

            const result =
                await activeFilter.onUseCurrentLocation();

            if (result) {
                setLocationValue(result);
            }
        } catch (error) {
            console.warn('Location error:', error);
        } finally {
            setLoadingLocation(false);
        }
    };

    const saveLocation = () => {
        if (activeFilter?.type !== 'location') return;

        updateFilter(activeFilter.key, locationValue);

        closeSubFilter();
    };

    // Reset.
    const resetFilters = () => {
        setDraft(createDefaultValues(filters));
        setActiveFilter(null);

        setMinPrice('');
        setMaxPrice('');

        setLocationSearch('');
        setLocationValue('');

        setCanFilter(false);

        onReset?.();
    };

    // Apply.
    const applyFilters = () => {
        onApply(draft);
        onClose();
    };

    // Main filter row.
    const renderFilterRow = (filter: FilterDefinition) => (
        <TouchableOpacity
            key={filter.key}
            activeOpacity={0.7}
            onPress={() => openFilter(filter)}
            className="flex-row items-center justify-between border-t border-white/20 px-5 py-3"
        >
            <View className="flex-1">
                <Text className="text-lg font-medium text-white">
                    {filter.label}
                </Text>

                <Text className="mt-1 text-sm text-white/80">
                    {getSummary(filter, draft[filter.key])}
                </Text>
            </View>

            <Ionicons
                name="chevron-forward"
                size={30}
                color="#FFFFFF"
            />
        </TouchableOpacity>
    );

    // Reusable dialog button.
    const DialogButton = ({
        label,
        onPress,
    }: {
        label: string;
        onPress: () => void;
    }) => (
        <GradientButton
            title={label}
            onPress={onPress}
            className="w-full rounded-lg"
            textClassName="text-xl"
            size="sm"
        />
    );

    // Price dialog.
    const renderPriceFilter = (filter: PriceFilter) => {
        const currency = filter.currency || '₦';

        return (
            <View className="rounded-[22px] border border-white/50 bg-gray p-4">
                <View className="mb-6 flex-row items-center justify-between">
                    <View className="flex-row items-center gap-2">
                        <Text className="text-xl font-bold text-white">
                            {currency}
                        </Text>

                        <Text className="text-xl font-semibold text-white">
                            {filter.label}
                        </Text>
                    </View>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={closeSubFilter}
                    >
                        <Ionicons
                            name="chevron-down"
                            size={28}
                            color="white"
                        />
                    </TouchableOpacity>
                </View>

                <View className="mb-6 flex-row gap-3">
                    {/* Minimum */}
                    <View className="h-[55px] flex-1 flex-row items-center rounded-xl border-2 border-primary px-3">
                        <View className="absolute -top-3 left-3 bg-[#1C1C1E] px-1">
                            <Text className="text-sm font-medium text-white/80">
                                From
                            </Text>
                        </View>

                        <Text className="mr-2 text-lg text-white">
                            {currency}
                        </Text>

                        <TextInput
                            value={formatPrice(minPrice)}
                            onChangeText={text =>
                                setMinPrice(sanitizePrice(text))
                            }
                            placeholder="Min"
                            placeholderTextColor="#A1A1AA"
                            keyboardType="number-pad"
                            className="h-full flex-1 p-0 text-base text-white"
                        />

                        {!!minPrice && (
                            <TouchableOpacity
                                onPress={() => setMinPrice('')}
                                className="h-7 w-7 items-center justify-center rounded-full bg-gray-300"
                            >
                                <Ionicons
                                    name="close"
                                    size={19}
                                    color="#222"
                                />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Maximum */}
                    <View className="h-[55px] flex-1 flex-row items-center rounded-xl border border-white/50 px-3">
                        <View className="absolute -top-3 left-3 bg-[#1C1C1E] px-1">
                            <Text className="text-sm font-medium text-white/80">
                                To
                            </Text>
                        </View>

                        <Text className="mr-2 text-lg text-white">
                            {currency}
                        </Text>

                        <TextInput
                            value={formatPrice(maxPrice)}
                            onChangeText={text =>
                                setMaxPrice(sanitizePrice(text))
                            }
                            placeholder="Max"
                            placeholderTextColor="#A1A1AA"
                            keyboardType="number-pad"
                            className="h-full flex-1 p-0 text-base text-white"
                        />

                        {!!maxPrice && (
                            <TouchableOpacity
                                onPress={() => setMaxPrice('')}
                                className="h-7 w-7 items-center justify-center rounded-full bg-gray-300"
                            >
                                <Ionicons
                                    name="close"
                                    size={19}
                                    color="#222"
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <Text className="mb-3 text-lg font-medium text-white">
                    Ads under
                </Text>

                <View className="mb-6 flex-row flex-wrap gap-x-4 gap-y-3">
                    {(filter.suggestions || []).map(price => (
                        <TouchableOpacity
                            key={price}
                            onPress={() => {
                                setMinPrice('');
                                setMaxPrice(String(price));
                            }}
                        >
                            <Text className="text-sm text-white/80">
                                {shortNumber(price)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <DialogButton
                    label="Done"
                    onPress={savePrice}
                />
            </View>
        );
    };

    // Brand, Model, Condition dialogs.
    const renderOptionsFilter = (filter: OptionsFilter) => {
        const current = draft[filter.key];
        const searchTerm = optionsSearch.trim().toLowerCase();
        const filteredOptions = filter.options.filter(option =>
            [option.label, option.value, option.brand].some(text =>
                text?.toLowerCase().includes(searchTerm),
            ),
        );

        return (
            <View className={`${activeFilter?.key === 'condition' ? 'rounded-[22px] border border-white/50 py-4' : 'rounded-t-[40px] rounded-b-2xl'} bg-gray`}>
                {activeFilter?.key === 'condition' ?
                    <>
                        <View className="px-4 flex-row items-center justify-between">
                            <View className="flex-row items-center gap-2">
                                <Text className="text-xl font-semibold text-white">
                                    {filter.label}
                                </Text>
                            </View>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                onPress={closeSubFilter}
                            >
                                <Ionicons
                                    name="chevron-down"
                                    size={28}
                                    color="white"
                                />
                            </TouchableOpacity>
                        </View>
                        <View className="border-b border-white/30 my-3" />
                    </>
                    :
                    <View className="flex-row items-center justify-between gap-8 px-4 py-4">

                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={closeSubFilter}
                            className="flex items-center justify-center"
                        >
                            <Ionicons
                                name="arrow-back"
                                size={28}
                                color="white"
                            />
                        </TouchableOpacity>
                        <SearchInput
                            value={optionsSearch}
                            onChangeText={setOptionsSearch}
                            placeholder="Search items..."
                            containerClassName="flex-1 mr-1 border border-white/80"
                        />
                        <Text className="w-12 text-xl font-semibold text-white">
                            {/* {filter.label} */}
                        </Text>
                    </View>
                }
                <ScrollView
                    className={`${activeFilter?.key === 'condition' ? 'max-h-[80%]' : 'h-[80%]'}`}
                    // style={{ activeFilter.key === 'condition' ? maxHeight: '80%' : height: '80%' }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {filteredOptions.map(option => {
                        const selected = Array.isArray(current)
                            ? current.includes(option.value)
                            : current === option.value;

                        return (
                            <Pressable
                                key={option.value}
                                onPress={() => selectOption(filter, option)}
                            >
                                <View
                                    className={`min-h-[62px] flex-row items-center justify-between px-4 py-3 ${activeFilter?.key !== 'condition' ? 'border-t border-white/20' : ''}`}
                                >
                                    <View className="flex-1">
                                        <Text className="text-lg text-white">
                                            {option.label}
                                        </Text>

                                        {option.count !== undefined && (
                                            <Text className="mt-1 text-sm text-white/80">
                                                {option.count.toLocaleString()} ads
                                            </Text>
                                        )}
                                    </View>

                                    <View
                                        className={`h-6 w-6 items-center justify-center rounded-full border-2 ${selected
                                            ? 'border-primary'
                                            : 'border-white/50'
                                            }`}
                                    >
                                        {selected && (
                                            <View className="h-3 w-3 rounded-full bg-primary" />
                                        )}
                                    </View>
                                </View>
                            </Pressable>
                        );
                    })}
                </ScrollView>

                <View className="min-h-34 pt-2 pb-6 px-8">
                    <DialogButton
                        label="Done"
                        onPress={closeSubFilter}
                    />
                </View>
            </View>
        );
    };

    // Location dialog.
    const renderLocationFilter = (filter: LocationFilter) => (
        <View className="rounded-[22px] border border-white/20 bg-gray p-4">
            <View className="mb-5 flex-row items-center gap-3">
                <SearchInput
                    value={locationSearch}
                    onChangeText={setLocationSearch}
                    placeholder="Search items..."
                    containerClassName="flex-1 mr-1 border border-white/80"
                />

                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={closeSubFilter}
                    className="flex items-center justify-center"
                >
                    <Ionicons
                        name="chevron-down"
                        size={28}
                        color="white"
                    />
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                onPress={useCurrentLocation}
                disabled={loadingLocation || !filter.onUseCurrentLocation}
                activeOpacity={0.7}
                className="mb-4 min-h-[65px] flex-row items-center gap-3"
            >
                <Ionicons
                    name="location"
                    size={35}
                    color="white"
                />

                <View className="flex-1">
                    <Text className="text-lg font-semibold text-primary">
                        My Location
                    </Text>

                    <Text className="mt-1 text-sm text-white/50">
                        {loadingLocation
                            ? 'Finding your location...'
                            : locationValue === 'current_location'
                                ? 'Selected'
                                : 'Tap to find'}
                    </Text>
                </View>

                {loadingLocation && (
                    <ActivityIndicator color={RED} />
                )}
            </TouchableOpacity>

            <ScrollView
                style={{ maxHeight: 180 }}
                keyboardShouldPersistTaps="handled"
            >
                {filteredLocations.map(location => (
                    <TouchableOpacity
                        key={location.value}
                        onPress={() => setLocationValue(location.value)}
                        className="flex-row items-center justify-between border-t border-[#454545] py-3"
                    >
                        <Text className="text-base text-white">
                            {location.label}
                        </Text>

                        {locationValue === location.value && (
                            <Ionicons
                                name="checkmark-circle"
                                size={22}
                                color={RED}
                            />
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View className="mt-5">
                <DialogButton
                    label="Done"
                    onPress={saveLocation}
                />
            </View>
        </View>
    );

    // Sub-filter overlay.
    const renderSubFilter = () => {
        if (!activeFilter) return null;

        return (
            <Modal
                visible={!!activeFilter}
                onClose={closeSubFilter}
                position="top"
                height={activeFilter.type === 'options' && activeFilter.key !== 'condition' ? '100%' : '40%'}
                backgroundColor="#00000000"
                backdropOpacity={0.1}
                spaceUp={activeFilter.type === 'options' && activeFilter.key !== 'condition' ? 10 : 80}
                showCloseButton={false}
            >
                <View className="flex-1 items-center justify-center">
                    <Pressable
                        onPress={closeSubFilter}
                        className="absolute inset-0"
                    />

                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        className="w-full"
                    >
                        {activeFilter.type === 'price' &&
                            renderPriceFilter(activeFilter)}

                        {activeFilter.type === 'options' &&
                            renderOptionsFilter(activeFilter)}

                        {activeFilter.type === 'location' &&
                            renderLocationFilter(activeFilter)}
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        );
    };

    return (
        <>
            {/* Main filter bottom sheet */}
            <BottomSheetModal
                visible={visible}
                onClose={onClose}
                height={canFilter ? "58%" : "50%"}
                backgroundColor={BG}
                topRadius={40}
                backdropOpacity={0.8}
                showHandle
                showCloseButton={false}
                dismissOnBackdropPress
                contentClass="pb-0"
            >
                {/* Header */}
                <View className="h-[65px] flex-row items-center justify-between px-6">
                    <TouchableOpacity
                        onPress={onClose}
                        className="h-10 w-10 items-start justify-center"
                    >
                        <Ionicons
                            name="chevron-back"
                            size={34}
                            color="white"
                        />
                    </TouchableOpacity>

                    <Text className="text-xl font-semibold text-white">
                        Filters
                    </Text>

                    <TouchableOpacity onPress={resetFilters}>
                        <Text className="text-lg text-white">
                            Reset
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Filters */}
                <ScrollView
                    className="flex-1"
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {filters.map(renderFilterRow)}
                </ScrollView>
                {canFilter &&
                    <View className="w-full flex self-center items-center justify-center pb-8 px-5">
                        <GradientButton
                            title="Apply Filters"
                            onPress={applyFilters}
                            className="w-full rounded-lg"
                            textClassName="text-xl"
                            size="md"
                        />
                    </View>
                }
            </BottomSheetModal>

            {/* Sub-filter dialog */}
            {renderSubFilter()}
        </>
    );
};

export default ListingFilters;
