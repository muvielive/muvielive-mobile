
import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

import BottomTab from '../../../../components/ui/BottomTab';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import SearchInput from '../../../../components/form/SearchInput';

import { UserStackParamList } from '../../../../navigation/type';

import {
    useChildrenCategories,
    useChildrenTypeCategories,
    useListings,
} from '../../hooks';
import { subString } from '../../../../lib/utils';
import CategoryColumn, { CategoryItem } from '../../components/CategoryColumn';
import Job from '../../../../../../assets/icons/job.png';
import Service from '../../../../../../assets/icons/service.png';
import GradientButton from '../../../../components/ui/GradientButton';
import { SubCategorySkeleton } from '../../../../components/ui/loaders';
import ListingGrid from '../../components/ListingGrid';
import AppActivityIndicator from '../../../../components/ui/AppActivityIndicator';

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;
const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE = 400;

export function SubCategoriesScreen({
    route,
}: NativeStackScreenProps<UserStackParamList, 'MarketSubCategories'>) {

    const {
        categoryId: routeCategoryId,
        categoryName,
        categoryType,
        parentId,
        similarListingId,
        childCount
    } = route.params;
    const [listingId, setListingId] = useState(similarListingId);
    const navigation = useNavigation<HomeNavigationProp>();
    const queryClient = useQueryClient();
    const [listingType, setListingType] = useState('');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [type, setType] = useState('job')
    const [page, setPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);

    const {
        subCategories,
        isLoading2,
        isError2,
    } = useChildrenCategories(routeCategoryId);

    const {
        listings,
        pagination,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
        isRefetching,
    } = useListings({
        page,
        size: PAGE_SIZE,
        category_id: routeCategoryId || undefined,
        listing_type: listingType || undefined,
        search: debouncedSearch || undefined,
        listing_id: listingId || undefined
    }, { enabled: true });

    const handleSearch = () => {
        setDebouncedSearch(search.trim());
    };

    // Filter subcategories in real time
    const filteredCategories = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return subCategories;
        }

        return subCategories.filter(category =>
            category.name.toLowerCase().includes(query)
        );

    }, [subCategories, search]);

    const handleNav = (category: CategoryItem) => {
        
        if (category.parent_id) {
            navigation.navigate('MarketSubCategories', {
                categoryId: category.id,
                categoryName: category.name,
                parentId: category.parent_id, 
                childCount: category.children?.length
            });
        } else {
            navigation.navigate('MarketListings', {
                categoryId: category.id,
                categoryName: category.name
            });
        }
    };

    const handleClearFilters = () => {
        setListingType('');
        setPage(1);
        setShowFilters(false);
        setListingId('');
    };

    const handleRefresh = () => {
        refetch();
    };

    const title = subString(categoryName, 30);

    return (
        <SafeAreaView className="flex-1 bg-black pt-6">

            <ScreenTopCenter
                title={title}
                rightIconName="ellipsis-horizontal"
                textLeftSpace={
                    title.length <= 15
                        ? 'left-24'
                        : title.length <= 30
                            ? 'left-16'
                            : 'left-8'
                }
                screen="listing-subcategories"
            />

            <View className="flex-row items-center justify-between px-4 mt-6 mb-4 gap-6">

                <SearchInput
                    value={search}
                    onChangeText={setSearch}
                    onSearch={handleSearch}
                    placeholder="Search items..."
                    containerClassName="flex-1 mr-2 border border-white/80 h-12"
                />

                <TouchableOpacity
                    className="flex-row items-center justify-content gap-1"
                    onPress={() => { }}
                >
                    <Ionicons
                        name="location"
                        size={20}
                        color="#fff"
                    />

                    <Text className="text-white text-xl font-medium">
                        Lagos
                    </Text>
                </TouchableOpacity>

            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <View className="flex bg-black px-2 mb-32 mt-3">

                    {childCount && childCount > 0 && categoryType !== 'cv' ? (
                        isLoading2 ? (
                            <SubCategorySkeleton
                                count={8}
                                imageSize={65}
                            />
                        ) : isError2 ? (
                            <View className="items-center px-8 py-16">
                                <Text className="text-center text-lg text-neutral-400">
                                    Could not load this categories section. Please try again.
                                </Text>
                            </View>
                        ) : filteredCategories.length === 0 ? (
                            <View className="items-center px-8 py-16">
                                <Ionicons
                                    name={search.trim() ? 'search-outline' : 'home'}
                                    size={52}
                                    color="#737373"
                                />

                                <Text className="mt-4 text-center text-lg text-neutral-400">
                                    {search.trim()
                                        ? `No subcategories found for "${search}".`
                                        : 'No categories available.'}
                                </Text>
                            </View>
                        ) : (

                            <CategoryColumn
                                categories={filteredCategories}
                                columns={3}
                                imageHeight={60}
                                imageWidth={60}
                                onPress={handleNav}
                                allowAll={false}
                                checkChildren={true}
                            />

                        )
                    ) : (
                        isLoading ? (
                            <AppActivityIndicator
                                visible={isLoading}
                                size="large"
                                color="#EF233C"
                                message="Loading listings..."
                                fullScreen={true}
                            />
                        ) : isError ? (
                            <View className="items-center px-8 py-16">
                                <Ionicons
                                    name="cloud-offline-outline"
                                    size={52}
                                    color="#737373"
                                />

                                <Text className="text-center text-lg text-neutral-400 mt-4">
                                    Could not load listings.
                                </Text>

                                <Text className="text-center text-sm text-neutral-500 mt-2">
                                    {error instanceof Error
                                        ? error.message
                                        : 'Please check your connection and try again.'}
                                </Text>

                                <TouchableOpacity
                                    onPress={handleRefresh}
                                    className="bg-red-600 px-6 py-3 rounded-lg mt-5"
                                >
                                    <Text className="text-white font-semibold">
                                        Try Again
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ) : listings.length === 0 ? (
                            <View className="items-center px-8 py-16">
                                <Ionicons
                                    name="search-outline"
                                    size={52}
                                    color="#737373"
                                />

                                <Text className="mt-4 text-center text-lg text-neutral-400">
                                    {debouncedSearch
                                        ? `No listings found for "${debouncedSearch}".`
                                        : 'No listings available.'}
                                </Text>

                                <Text className="text-neutral-500 text-sm mt-2 text-center">
                                    Try changing your search or filters.
                                </Text>

                                <TouchableOpacity
                                    onPress={() => {
                                        setSearch('');
                                        setDebouncedSearch('');
                                        handleClearFilters();
                                    }}
                                    className={`mt-5 ${isRefetching ? 'opacity-0.5' : ''}`}
                                    disabled={isRefetching}
                                >
                                    <Text className="text-red-500 font-semibold">
                                        Clear Search and Filters
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <ListingGrid
                                listings={listings}
                                columns={2}
                                imageAspectRatio={0.86}
                                showLocation={true}
                                locationClass="text-white/70"
                            />
                        )
                    )}


                </View>

            </ScrollView>

            <BottomTab activeTab="market" />

        </SafeAreaView>
    );
}
