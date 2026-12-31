
import React, { useMemo, useState, useCallback } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    RefreshControl,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Plus from '../../../../../../assets/icons/plus.png';

import BottomTab from '../../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import { UserStackParamList } from '../../../../navigation/type';

import { useOwnedListings, useUpdateListingStatus } from '../../hooks';
import GradientButton from '../../../../components/ui/GradientButton';
import ListingColumn from '../../components/ListingColumn';
import { SellerListingSkeleton } from '../../../../components/ui/loaders/SellerListingSkeleton';
import { GlobalScrollView } from '../../../../components/utils/GlobalScrollView';

type ListingStatus = 'published' | 'draft' | 'out-of-stock' | 'sold';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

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

export function SellerListingsScreen() {
    const navigation = useNavigation<HomeNavigationProp>();

    const [search, setSearch] = useState('');

    const {
        listings,
        isLoading,
        isError,
        error,
        refetch,
        isRefetching,
    } = useOwnedListings();

    // Pull-to-refresh
    const onRefresh = useCallback(async () => {
        try {
            await refetch();
        } catch (err) {
            console.log('Failed to refresh listings:', err);
        }
    }, [refetch]);

    // Filter listings by search query.
    const filteredListings = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return listings;
        }

        return listings.filter(listing =>
            listing.name?.toLowerCase().includes(query)
        );
    }, [listings, search]);

    // Group listings by status in the required order.
    const groupedListings = useMemo(() => {
        return STATUS_SECTIONS.map(section => ({
            ...section,
            listings: filteredListings.filter(
                listing => listing.status === section.status
            ),
        }));
    }, [filteredListings]);

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">

            <ScreenTopCenter
                title="Your Listings"
                rightIconName="ellipsis-horizontal"
                textPosition="left"
                screen="owned-listings"
            />

            {/* Create Listing Button */}
            <View className="w-[75%] self-center items-center justify-center px-4 mb-6">
                <GradientButton
                    title="Create Listing"
                    onPress={() => {
                        navigation.navigate('CreateMarketListingWithCat', {
                            categoryId: '',
                            categoryName: '',
                            parentId: '',
                        });
                    }}
                    image={Plus}
                    className="w-full rounded-lg"
                    textClassName="text-xl"
                />
            </View>

            {/* <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingBottom: 120,
                    flexGrow: 1,
                }}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={onRefresh}
                        tintColor="#DD171E"
                        colors={['#FF323E']}
                        progressBackgroundColor="#222222"
                    />
                }
            > */}
            <GlobalScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{
                    paddingBottom: 120,
                    flexGrow: 1,
                }}
            >
                <View className="flex-1 bg-black px-2">

                    {isLoading ? (
                        <SellerListingSkeleton
                            count={8}
                            imageSize={90}
                        />

                    ) : isError ? (
                        <View className="items-center px-8 py-16">
                            <Text className="text-center text-lg text-neutral-400">
                                {error
                                    ? error.message
                                    : 'Could not load your listings. Please try again.'}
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
                                    ? `No listings found for "${search}".`
                                    : 'No listings available.'}
                            </Text>
                        </View>
                    ) : (
                        <View className="gap-2">

                            {groupedListings.map(section => {
                                if (section.listings.length === 0) {
                                    return null;
                                }

                                return (
                                    <View key={section.status}>
                                        <ListingColumn
                                            listings={section.listings}
                                            imageHeight={78}
                                            imageWidth={75}
                                            status={section.status}
                                            statusColor={section.color}
                                        />
                                    </View>
                                );
                            })}

                        </View>
                    )}

                </View>
            </GlobalScrollView>
            <BottomTab activeTab="market" />

        </SafeAreaView>
    );
}
