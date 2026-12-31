
import React, { useMemo, useState, useCallback, useEffect } from 'react';

import {
    SafeAreaView,
    View,
    Text,
    TouchableOpacity,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Plus from '../../../../../../assets/icons/plus.png';

import BottomTab from '../../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import { UserStackParamList } from '../../../../navigation/type';

import { useDeleteSave, useOwnedListings, useSaves, useUpdateListingStatus } from '../../hooks';
import GradientButton from '../../../../components/ui/GradientButton';
import ListingColumn from '../../components/ListingColumn';
import { SellerListingSkeleton } from '../../../../components/ui/loaders/SellerListingSkeleton';
import { GlobalScrollView } from '../../../../components/utils/GlobalScrollView';
import { extractChildren } from '../../../../lib/utils';
import SearchInput from '../../../../components/form/SearchInput';

type ListingStatus = 'published' | 'draft' | 'out-of-stock' | 'sold';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

const SEARCH_DEBOUNCE = 400;

const STATUS_SECTIONS: {
    status: ListingStatus;
    title: string;
    color: string;
}[] = [
        {
            status: 'published',
            title: 'Published',
            color: 'success',
        },
        {
            status: 'draft',
            title: 'Draft',
            color: 'warning',
        },
        {
            status: 'out-of-stock',
            title: 'Out of Stock',
            color: 'danger',
        },
        {
            status: 'sold',
            title: 'Sold',
            color: 'info',
        },
    ];

export function SavedListingsScreen() {
    const navigation = useNavigation<HomeNavigationProp>();

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const {
        saves,
        isLoading2,
        isError2,
        error2,
        refetch,
        isRefetching2,
    } = useSaves();

    const listings = extractChildren(saves, 'listing');

    // Filter saves by search query.
    const filteredListings = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return listings;
        }

        return listings.filter(listing =>
            listing.name?.toLowerCase().includes(query)
        );
    }, [saves, search]);

    // Group saves by status in the required order.
    const groupedListings = useMemo(() => {
        return STATUS_SECTIONS.map(section => ({
            ...section,
            listings: filteredListings.filter(
                listing => listing.status === section.status
            ),
        }));
    }, [filteredListings]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, SEARCH_DEBOUNCE);

        return () => clearTimeout(timeout);
    }, [search]);

    const handleSearch = () => {
        setDebouncedSearch(search.trim());
    };

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">

            <ScreenTopCenter
                title="Saved Items"
                rightIconName="ellipsis-horizontal"
                textPosition="left"
                screen="saved-listings"
            />
            <View className="flex-row items-center justify-between px-4 mb-4 mt-2">

                <SearchInput
                    value={search}
                    onChangeText={setSearch}
                    onSearch={handleSearch}
                    placeholder="Search items..."
                    containerClassName="flex w-[75%] mr-1 border border-white/80 h-14"
                />

                <TouchableOpacity
                    className="flex-row items-center gap-1"
                    activeOpacity={0.7}
                >
                    {/* <Ionicons
            name="location"
            size={20}
            color="#fff"
          /> */}

                    {/* <Text className="text-white text-xl font-medium">
            Lagos
          </Text> */}
                </TouchableOpacity>

            </View>
            <GlobalScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                    paddingBottom: 120,
                    flexGrow: 1,
                }}
            >
                <View className="flex-1 bg-black px-2 mt-4">

                    {isLoading2 ? (
                        <SellerListingSkeleton
                            count={8}
                            imageSize={90}
                        />

                    ) : isError2 ? (
                        <View className="items-center px-8 py-16">
                            <Text className="text-center text-lg text-neutral-400">
                                {error2
                                    ? error2.message
                                    : 'Could not load your saved items. Please try again.'}
                            </Text>
                        </View>
                    ) : filteredListings.length === 0 ? (
                        <View className="items-center px-8 py-16">
                            <Ionicons
                                name="search-outline"
                                size={52}
                                color="#737373"
                            />

                            <Text className="mt-4 text-center text-lg text-neutral-400">
                                {search.trim()
                                    ? `No saved items found for "${search}".`
                                    : 'No saved items available.'}
                            </Text>
                        </View>
                    ) : (
                        <View className="gap-2">
                            <ListingColumn
                                listings={listings}
                                imageHeight={78}
                                imageWidth={75}
                                screen="saved-listings"
                            />
                        </View>
                    )}

                </View>
            </GlobalScrollView>
            <BottomTab activeTab="market" />

        </SafeAreaView>
    );
}
