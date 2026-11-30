
import React, { useMemo, useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    Image,
    TouchableOpacity,
    TextInput,
    RefreshControl,
    Alert,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';

import {
    NativeStackNavigationProp,
} from '@react-navigation/native-stack';

import Ionicons from 'react-native-vector-icons/Ionicons';

import BottomTab from '../../../../components/ui/BottomTab';

import { UserStackParamList } from '../../../../navigation/type';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import { Listing, Review as MarketReview, SellerResponse } from '../../api/market.types';
import { useSellerListings, useSellerProfile } from '../../hooks';
import AppActivityIndicator from '../../../../components/ui/AppActivityIndicator';
import GradientButton from '../../../../components/ui/GradientButton';

import Chat from '../../../../../../assets/icons/inbox-chat.png';
import Rate from '../../../../../../assets/icons/rate.png';
import { APP_NAME } from '../../../../lib/constants';
import { formatDate, getYearFromDate } from '../../../../lib/utils';
import SearchInput from '../../../../components/form/SearchInput';
import ListingGrid from '../../components/ListingGrid';
import { useSellerReviews } from '../../hooks/useReview';

type HomeNavigationProp =
    NativeStackNavigationProp<UserStackParamList>;

interface Review {
    id: string;
    name: string;
    avatar: string;
    date: string;
    rating: number;
    comment: string;
}

interface SellerListing {
    id: string;
    title: string;
    price: string;
    image: string;
}


interface ViewSellerScreenProps {
    route: {
        params: {
            sellerId: string;
        };
    };
}

export function SellerProfileScreen({ route }: ViewSellerScreenProps) {
    const navigation = useNavigation<HomeNavigationProp>();
    const sellerId = route.params.sellerId

    const [showMenu, setShowMenu] = useState(false);
    const [search, setSearch] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    const {
        seller,
        isLoading,
        isFetching,
        isError,
        error,
    } = useSellerProfile(sellerId);

    const {
        listings,
        isLoading2,
        isFetching2,
        isError2,
        error2,
    } = useSellerListings(sellerId);

    const {
        reviews,
        isLoading3,
        isFetching3,
        isError3,
        error3,
    } = useSellerReviews(sellerId, {page: 1, size: 2});

    const filteredListings = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return listings;

        return listings.filter(item =>
            item.name.toLowerCase().includes(query),
        );
    }, [listings, search]);

    const handleRefresh = async () => {
        setRefreshing(true);

        try {
            // Replace with your seller profile and listings refetch calls.
            await new Promise(resolve => setTimeout(resolve, 800));
        } finally {
            setRefreshing(false);
        }
    };

    const handleReportUser = () => {
        setShowMenu(false);

        Alert.alert(
            'Report seller',
            'Would you like to report this seller?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Continue',
                    onPress: () => {
                        // Navigate to your report screen.
                    },
                },
            ],
        );
    };

    const handleBlockUser = () => {
        setShowMenu(false);

        Alert.alert(
            'Block seller',
            'Are you sure you want to block this seller?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Block',
                    style: 'destructive',
                    onPress: () => {
                        // Call your block seller API.
                    },
                },
            ],
        );
    };

    const handleMessage = () => {
        // Navigate to your chat screen.
    };

    const handleRateSeller = () => {
        // Open your seller rating modal or screen.
    };

    const renderStars = (rating: number, size = 18) => (
        <View className="flex-row items-center">
            {[1, 2, 3, 4, 5].map(star => (
                <Ionicons
                    key={star}
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={size}
                    color="#FFB800"
                    style={{ marginRight: 2 }}
                />
            ))}
        </View>
    );

    const renderReview = (item: MarketReview) => (
        <View
            key={item.id}
            className="w-1/2 bg-neutral-900 rounded-[22px] p-3"
        >
            <View className="flex-row items-center">
                <Image
                    source={{ uri: item.reviewer_avatar_url ?? item.reviewer.avatar }}
                    className="w-[68px] h-[68px] rounded-full bg-neutral-700"
                    resizeMode="cover"
                />

                <View className="flex-1 ml-3">
                    <Text
                        className="text-white text-lg font-semibold"
                        numberOfLines={1}
                    >
                        {item.reviewer.name}
                    </Text>

                    <Text className="text-neutral-400 text-xs mt-0.5">
                        {formatDate(item.created_at, {year: "2-digit", month: "long", day: "numeric" }, false)}
                    </Text>

                    <View className="mt-1">
                        {renderStars(Number(item.rating), 17)}
                    </View>
                </View>
            </View>

            <Text
                className="text-white text-sm mt-3"
                numberOfLines={1}
            >
                {item.comment}
            </Text>
        </View>
    );

    const renderListing = (item: Listing) => (
        <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            className="w-[132px] mr-3"
            onPress={() => {
                // Navigate to listing details.
            }}
        >
            <Image
                source={{ uri: item.thumbnail_url ?? ''}}
                className="w-full h-[145px] rounded-xl bg-neutral-800"
                resizeMode="cover"
            />

            <Text
                className="text-white text-sm font-semibold mt-2"
                numberOfLines={1}
            >
                {item.price_from}
            </Text>

            <Text
                className="text-neutral-400 text-xs mt-1"
                numberOfLines={1}
            >
                {item.name}
            </Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">
            <ScreenTopCenter
                title="Marketplace Profile"
                rightIconName="ellipsis-horizontal"
                textPosition="left"
                screen="seller-profile"
                textLeftSpace="left-20"
                // onRightButtonPress={() => {
                //     // setOpenBottomModal(true)
                // }}
            />
            <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor="#EF233C"
                        colors={['#EF233C']}
                        progressBackgroundColor="#222"
                    />
                }
            >
                {(isFetching || isLoading) ? (
                    <View className="items-center py-4">
                        <AppActivityIndicator
                            size="large"
                            color="#EF233C"
                            message="Fetching seller data..."
                            fullScreen
                        />
                    </View>
                )
                    :
                    <View className="px-4 pb-32">

                        {/* Seller Profile */}
                        <View className="flex-row items-center mb-5">

                            <View className="items-center">
                                <Image
                                    source={{ uri: seller?.image_url }}
                                    className="w-32 h-32 rounded-full bg-neutral-800"
                                    resizeMode="cover"
                                />

                                <View className="flex-row items-center bg-red-800 rounded-full px-4 py-1 mt-2">
                                    <Ionicons
                                        name="star"
                                        size={24}
                                        color="#FFB800"
                                    />

                                    <Text className="text-white text-2xl font-medium ml-2">
                                        {Number(seller?.seller?.rating).toFixed(1)}
                                    </Text>
                                </View>
                            </View>

                            <View className="flex-1 ml-5">
                                <Text className="text-white text-3xl font-semibold">
                                    {seller?.name}
                                </Text>

                                <Text className="text-white text-xl mt-1">
                                    {APP_NAME} member since {seller && getYearFromDate(seller.created_at)}
                                </Text>

                                <View className="flex-row items-center justify-center gap-3">
                                    <Text className="text-white/80 text-lg mt-1">
                                        45 friends
                                    </Text>
                                    <Ionicons name="ellipse" size={5} color="#fff" />
                                    <Text className="text-white/80 text-lg mt-1">
                                        Active Seller and Buyer
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => {
                                        // Navigate to all seller reviews.
                                    }}
                                    className="flex-row bg-white/20 rounded-xl py-3 items-center justify-center gap-2 mt-5"
                                >
                                    <Text className="text-white text-xl font-medium">Share</Text>
                                    <Ionicons name="arrow-redo-outline" size={28} color="#fff" />
                                </TouchableOpacity>
                            </View>

                        </View>

                        {/* Message and Rate Seller */}
                        <View className="flex-row gap-3 mb-9">
                            <View className="w-1/2 flex self-center items-center justify-center">
                                <GradientButton
                                    title="Message"
                                    onPress={() => { handleMessage }}
                                    image={Chat}
                                    iconPosition="left"
                                    className="w-full rounded-lg"
                                    textClassName="text-xl"
                                    size="md"
                                />
                            </View>

                            <View className="w-1/2 flex self-center items-center justify-center">
                                <GradientButton
                                    title="Rate Seller"
                                    onPress={() => { handleRateSeller }}
                                    image={Rate}
                                    iconPosition="left"
                                    className="w-full rounded-lg"
                                    textClassName="text-xl"
                                    size="md"
                                />
                            </View>

                        </View>

                        {/* About Me */}
                        <View className="mb-7">

                            <Text className="text-white text-2xl font-semibold mb-3">
                                About me
                            </Text>

                            <View className="flex-row items-center">
                                <Ionicons
                                    name="home-outline"
                                    size={32}
                                    color="#fff"
                                />

                                <Text className="text-white text-lg ml-1">
                                    Lives in {seller?.office_address}
                                </Text>
                            </View>

                        </View>

                        {/* Rating and Strengths */}
                        <View className="mb-8">

                            <Text className="text-white text-2xl font-semibold mb-3">
                                Rating and strengths
                            </Text>

                            <View className="flex-row items-center flex-wrap">
                                {renderStars(Math.round(Number(seller?.seller?.rating)), 24)}

                                <Text className="text-white text-2xl ml-3">
                                    {Number(seller?.seller?.rating).toFixed(1)} ({seller?.seller?.rating})
                                </Text>
                            </View>

                        </View>

                        {/* Reviews */}
                        <View className="mb-8">

                            <Text className="text-white text-2xl font-semibold mb-4">
                                Buyers review & comments
                            </Text>

                            <View
                                className="flex-row items-center justify-between gap-2"
                            >
                                {reviews.map(renderReview)}
                            </View>

                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    navigation.navigate('MarketSellerReviews', {
                                        sellerId: seller?.id ?? '',
                                        sellerName: seller?.name ?? ''
                                    })
                                }}
                                className="bg-neutral-800 rounded-xl py-4 items-center mt-5"
                            >
                                <Text className="text-white text-xl font-semibold">
                                    See all reviews
                                </Text>
                            </TouchableOpacity>

                        </View>

                        {/* Seller Listings */}
                        <View>

                            <Text className="text-white text-2xl font-semibold mb-5">
                                {seller?.name}'s listings
                            </Text>

                            {/* Listing Search */}
                            {/* <View className="flex-row items-center border-2 border-white rounded-full px-4 h-14 w-[85%] mb-5">

                                <TextInput
                                    value={search}
                                    onChangeText={setSearch}
                                    placeholder="Search listings..."
                                    placeholderTextColor="#fff"
                                    className="flex-1 text-white text-lg p-0"
                                    returnKeyType="search"
                                />
                               

                                {!!search && (
                                    <TouchableOpacity
                                        onPress={() => setSearch('')}
                                        className="mr-2"
                                    >
                                        <Ionicons
                                            name="close-circle"
                                            size={21}
                                            color="#aaa"
                                        />
                                    </TouchableOpacity>
                                )}

                                <Ionicons
                                    name="search"
                                    size={34}
                                    color="#fff"
                                />

                            </View> */}
                            <SearchInput
                                value={search}
                                onChangeText={setSearch}
                                // onSearch={handleSearch}
                                placeholder="Search items..."
                                containerClassName="w-[75%] mr-1 border border-white/80 mb-3"
                            />

                            {/* Listings Horizontal Grid */}
                            {filteredListings.length > 0 ? (
                                <ListingGrid
                                    listings={filteredListings}
                                    columns={4}
                                    imageAspectRatio={1}
                                    showCondition={false}
                                    showName={false}
                                    priceClass="text-white text-lg font-bold"
                                />
                            ) : (
                                <View className="items-center py-10">
                                    <Ionicons
                                        name="search-outline"
                                        size={40}
                                        color="#737373"
                                    />

                                    <Text className="text-neutral-400 text-base mt-3">
                                        No listings found.
                                    </Text>
                                </View>
                            )}

                        </View>

                    </View>
                }
            </ScrollView>

            <BottomTab activeTab="market" />

        </SafeAreaView>
    );
}
