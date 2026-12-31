import React, { useEffect, useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {
    MovieLibraryCard,
    type LibraryMovie,
    type LibraryTab,
} from '../components/MovieLibraryCard';
import type { Movie } from '../api/movie.types';
import {
    useCarts,
    useDeleteCart,
    useDeleteFavorite,
    useExtendMovie,
    useFavorites,
    useRentals,
    useRentMovie,
} from '../hooks';
import type { MovieRental } from '../api/movie.types';
import type { UserStackParamList } from '../../../navigation/type';
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';
import { useToast } from '../../../components/ui/ToastProvider';
import { getApiErrorMessage, getMediaUrl, getRandom } from '../../../lib/utils';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';
import BottomTab from '../../../components/ui/BottomTab';
import GradientButton from '../../../components/ui/GradientButton';
import { GlobalScrollView } from '../../../components/utils/GlobalScrollView';

function toLibraryMovie(movie: Movie): LibraryMovie {
    return {
        id: movie.id,
        title: movie.title,
        poster: getMediaUrl(movie.id, 'thumbnail') ?? '',
        rental_hours: movie.rental_hours,
        rental_price: movie.price,
    };
}

function getRentalExpiry(rental: MovieRental): string | null {
    const expirations = [rental.expires_at, rental.extension_expires_at]
        .filter((expiration): expiration is string => Boolean(expiration))
        .map((expiration) => ({
            value: expiration,
            timestamp: Date.parse(expiration),
        }))
        .filter(({ timestamp }) => Number.isFinite(timestamp))
        .sort((a, b) => b.timestamp - a.timestamp);

    return expirations[0]?.value ?? null;
}

export function MovieLibraryScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<
        NativeStackNavigationProp<UserStackParamList, 'Library'>
    >();
    const toast = useToast();
    const [activeTab, setActiveTab] = useState<LibraryTab>('Rented');

    const rentalsQuery = useRentals();
    const cartsQuery = useCarts();
    const favoritesQuery = useFavorites();
    const rentMovie = useRentMovie(null);
    const extendMovie = useExtendMovie(null);
    const removeCart = useDeleteCart(null);
    const removeFavorite = useDeleteFavorite(null);

    const rentedMovies = rentalsQuery.rentals.map((rental) => ({
        ...toLibraryMovie(rental.movie),
        rentalId: rental.id,
        rentalStatus: rental.status,
        expiresAt: getRentalExpiry(rental),
    }));
    const cartMovies = cartsQuery.carts.map((cart) =>
        toLibraryMovie(cart.movie),
    );
    const favoriteMovies = favoritesQuery.favorites.map((favorite) =>
        toLibraryMovie(favorite.movie),
    );

    const moviesByTab: Record<LibraryTab, LibraryMovie[]> = {
        Rented: rentedMovies,
        Cart: cartMovies,
        Favorite: favoriteMovies,
    };

    const movies = moviesByTab[activeTab];
    const loadingByTab: Record<LibraryTab, boolean> = {
        Rented: rentalsQuery.isLoading,
        Cart: cartsQuery.isLoading,
        Favorite: favoritesQuery.isLoading,
    };
    const errorByTab: Record<LibraryTab, Error | null> = {
        Rented: rentalsQuery.error,
        Cart: cartsQuery.error,
        Favorite: favoritesQuery.error,
    };
    const loading = loadingByTab[activeTab];
    const activeError = errorByTab[activeTab];
    const queryError =
        rentalsQuery.error ?? cartsQuery.error ?? favoritesQuery.error;

    useEffect(() => {
        if (queryError) {
            toast.error(getApiErrorMessage(queryError, 'Could not load library'));
        }
    }, [queryError, toast]);

    const handleRent = async (movie: LibraryMovie) => {
        try {
            await rentMovie.mutateAsync(movie.id);
            toast.success('Movie rented');
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'Could not rent movie'));
        }
    };

    const handleExtend = async (movie: LibraryMovie) => {
        if (!movie.rentalId) {
            toast.error('Could not find the rental to extend');
            return;
        }

        try {
            await extendMovie.mutateAsync(movie.rentalId);
            toast.success('Rental extended');
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'Could not extend rental'));
        }
    };

    const handleRemove = async (movie: LibraryMovie, tab: LibraryTab) => {
        try {
            if (tab === 'Cart') {
                await removeCart.mutateAsync(movie.id);
                toast.success('Removed from cart');
            } else if (tab === 'Favorite') {
                await removeFavorite.mutateAsync(movie.id);
                toast.success('Removed from favorites');
            }
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'Could not remove movie'));
        }
    };

    const handleMoviePress = (movie: LibraryMovie) => {
        navigation.navigate('Movie', { movieId: movie.id });
    };

    return (
        <SafeAreaView
            className="flex-1 bg-black pt-12 px-2"
        >
            <ScreenTopCenter title="Library" />
            <ScrollView className="px-4 pt-4"
                contentContainerStyle={{
                    paddingBottom: insets.bottom,
                }}
                showsVerticalScrollIndicator={false}
            >
                {/* Tabs */}
                <View className="flex-row gap-3">
                    {(['Rented', 'Cart', 'Favorite'] as LibraryTab[]).map(
                        (tab) => {
                            const selected = activeTab === tab;

                            return (
                                selected ?
                                    <View
                                        key={tab + getRandom("string")}
                                        className="w-1/3 flex-1 self-center items-center justify-center">
                                        <GradientButton
                                            key={tab + getRandom("string")}
                                            title={tab}
                                            onPress={() => setActiveTab(tab)}
                                            className="w-full rounded-lg"
                                            textClassName="text-lg font-bold"
                                            size="sm"
                                        />
                                    </View>
                                    :
                                    <TouchableOpacity
                                        key={tab}
                                        onPress={() => setActiveTab(tab)}
                                        activeOpacity={0.8}
                                        className="flex-1 items-center justify-center rounded-lg py-2 bg-neutral-900"
                                    >
                                        <Text className="text-lg font-bold text-white">
                                            {tab}
                                        </Text>
                                    </TouchableOpacity>
                            );
                        },
                    )}
                </View>
            </ScrollView>

            <GlobalScrollView
                className="mt-6 pb-20"
                contentContainerStyle={{
                    paddingBottom: insets.bottom + 24,
                }}
                showsVerticalScrollIndicator={false}
            >

                {loading ? (
                    <AppActivityIndicator
                        visible={loading}
                        size="large"
                        color="#EF233C"
                        message="fetching movies..."
                    />
                ) : activeError ? (
                    <View className="items-center px-8 py-16">
                        <Text className="text-center text-lg text-neutral-400">
                            Could not load this library section. Please try again.
                        </Text>
                    </View>
                ) : movies.length === 0 ? (
                    <View className="items-center px-8 py-16">
                        <Ionicons
                            name={
                                activeTab === 'Rented'
                                    ? 'film-outline'
                                    : activeTab === 'Cart'
                                        ? 'cart-outline'
                                        : 'heart-outline'
                            }
                            size={52}
                            color="#737373"
                        />

                        <Text
                            className="mt-4 text-center text-lg text-neutral-400">
                            {activeTab === 'Rented'
                                ? 'You have no rented movies yet.'
                                : activeTab === 'Cart'
                                    ? 'Your cart is empty.'
                                    : 'You have no favorite movies yet.'}
                        </Text>
                    </View>
                ) : (
                    <>
                        <Text className="mb-5 px-5 text-xl font-semibold text-white">
                            {activeTab === 'Rented'
                                ? 'Your rented movies'
                                : activeTab === 'Cart'
                                    ? 'Your cart'
                                    : 'Your favorite movies'}
                        </Text>
                        <View className={`flex-wrap ${movies.length > 1 ? 'flex-row' : 'flex-start' }`}>
                            {movies.map((movie) => (
                                <MovieLibraryCard
                                    key={movie.id + getRandom("string")}
                                    movie={movie}
                                    tab={activeTab}
                                    onExtend={handleExtend}
                                    onRent={handleRent}
                                    onRemove={
                                        activeTab === 'Cart' || activeTab === 'Favorite'
                                            ? handleRemove
                                            : undefined
                                    }
                                    onMoviePress={handleMoviePress}
                                />
                            ))}
                        </View>
                    </>
                )}
            </GlobalScrollView>
            <BottomTab activeTab='library' />
        </SafeAreaView>
    );
}