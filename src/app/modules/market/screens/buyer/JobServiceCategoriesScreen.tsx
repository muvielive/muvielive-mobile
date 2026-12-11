
import React, { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    Image,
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

export function JobServiceCategoriesScreen({
    route,
}: NativeStackScreenProps<UserStackParamList, 'MarketJobServiceCategories'>) {

    const {
        categoryId: routeCategoryId,
        categoryName,
        categoryType,
        parentId,
        similarListingId,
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
    const isServiceTab = categoryType === 'job' && type === 'service';

    // const {
    //     subCategories,
    //     isLoading2,
    //     isError2,
    //     refetch2
    // } = useChildrenCategories(routeCategoryId, type);

    const {
        subCategories: serviceCategories,
        isLoading3,
        isError3,
        refetch3,
    } = useChildrenTypeCategories(
        'service',
        false,
    );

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
    }, { enabled: !isServiceTab });

    const handleSearch = () => {
        setDebouncedSearch(search.trim());
    };

    const filteredServiceCategories = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) {
            return serviceCategories;
        }

        return serviceCategories.filter(category =>
            category.name.toLowerCase().includes(query)
        );
    }, [serviceCategories, search]);

    const handleNav = (category: CategoryItem) => {
        if (parentId) {
            navigation.navigate('MarketSubCategories', {
                categoryId: category.id,
                categoryName: category.name,
                parentId: category.parent_id
            });
        } else {
            navigation.navigate('MarketListings', {
                categoryId: category.id,
                categoryName: category.name
            });
        }
    };

    const switchJobServiceTabs = async (targetCategoryId: string, selectedType: string) => {
        if (selectedType === 'job') {
            setType('job');
            setListingType('job');
            setPage(1);
            await queryClient.invalidateQueries({
                queryKey: [
                    'market-listings',
                    {
                        page: 1,
                        size: PAGE_SIZE,
                        category_id: targetCategoryId || undefined,
                        listing_type: 'job',
                        search: debouncedSearch || undefined,
                        listing_id: listingId || undefined,
                    },
                ],
                exact: true,
            });
        } else if (selectedType === 'service') {
            setType('service');
            setPage(1);
            await refetch3();
        }
    }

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
        <SafeAreaView className="flex-1 bg-black pt-12">

            <ScreenTopCenter
                title={title + ' ' + categoryType}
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

            <View className="flex-row items-center justify-between px-4 mb-4 gap-6">

                <SearchInput
                    value={search}
                    onChangeText={setSearch}
                    onSearch={handleSearch}
                    placeholder="Search items..."
                    containerClassName="flex-1 mr-2 border border-white/80"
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
                {categoryType === 'job' &&
                    <View className="flex-row items-center justify-between px-4 mb-4 gap-2">
                        {type === 'job' ?
                            <GradientButton
                                title="Jobs"
                                onPress={() => {
                                    switchJobServiceTabs(routeCategoryId, 'job')
                                }}
                                className={`w-1/2 h-12 flex-1 overflow-hidden rounded-lg ${isLoading ? 'opacity-50' : ''
                                    }`}
                                size="md"
                                textClassName="text-xl font-medium"
                                image={Job}
                                iconPosition='right'
                            />
                            :
                            <TouchableOpacity
                                className={`w-1/2 flex-row items-center justify-center py-3 rounded-lg gap-4 ${type === 'job' ? 'bg-primary' : 'bg-neutral-800'}`}
                                onPress={() => {
                                    switchJobServiceTabs(routeCategoryId, 'job')
                                }}
                            >
                                <Text className="text-white text-xl font-medium">
                                    Jobs
                                </Text>

                                <Image
                                    source={Job}
                                    className="h-6 w-6"
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        }
                        {type === 'service' ?
                            <GradientButton
                                title="Services"
                                onPress={() => {
                                    switchJobServiceTabs(routeCategoryId, 'service')
                                }}
                                className={`w-1/2 h-12 flex-1 overflow-hidden rounded-lg ${isLoading ? 'opacity-50' : ''
                                    }`}
                                size="md"
                                textClassName="text-xl font-medium"
                                image={Service}
                                iconPosition='right'
                            />
                            :
                            <TouchableOpacity
                                className={`w-1/2 flex-row items-center justify-center py-3.5 rounded-lg gap-4 ${type === 'service' ? 'bg-primary' : 'bg-neutral-800'}`}
                                onPress={() => {
                                    switchJobServiceTabs(routeCategoryId, 'service')
                                }}
                            >
                                <Text className="text-white text-xl font-medium">
                                    Services
                                </Text>

                                <Image
                                    source={Service}
                                    className="h-5 w-5"
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        }
                    </View>
                }
                <View className="flex bg-black px-2 mb-32 mt-3">

                    {type === 'service' ? (
                        isLoading3 ? (
                            <SubCategorySkeleton count={8} imageSize={65} />
                        ) : isError3 ? (
                            <View className="items-center px-8 py-16">
                                <Text className="text-center text-lg text-neutral-400">
                                    Could not load this library section. Please try again.
                                </Text>
                            </View>
                        ) : filteredServiceCategories.length === 0 ? (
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
                                categories={filteredServiceCategories}
                                columns={3}
                                imageHeight={60}
                                imageWidth={60}
                                onPress={handleNav}
                            />
                        )
                    ) : 
                    // (
                    //     isLoading2 ? (
                    //         <SubCategorySkeleton
                    //             count={8}
                    //             imageSize={65}
                    //         />
                    //     ) : isError2 ? (
                    //         <View className="items-center px-8 py-16">
                    //             <Text className="text-center text-lg text-neutral-400">
                    //                 Could not load this library section. Please try again.
                    //             </Text>
                    //         </View>
                    //     ) : type === 'job' ? (
                            <>
                                {/* {filteredCategories.length > 0 && (
                                    <CategoryColumn
                                        categories={filteredCategories}
                                        columns={3}
                                        imageHeight={60}
                                        imageWidth={60}
                                        onPress={handleNav}
                                    />
                                )} */}
                                {isLoading ? (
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
                                )}
                            </>
                    //     ) : (
                    //         <CategoryColumn
                    //             categories={[]}
                    //             columns={3}
                    //             imageHeight={60}
                    //             imageWidth={60}
                    //             onPress={handleNav}
                    //         />
                    //     )
                    // )
                    }

                </View>

            </ScrollView>

            <BottomTab activeTab="market" />

        </SafeAreaView>
    );
}
