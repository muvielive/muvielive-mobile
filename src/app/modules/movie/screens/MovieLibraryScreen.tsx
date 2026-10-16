import React, { useState } from 'react';

import {
    SafeAreaView,
    ScrollView,
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { MovieLibraryCard } from '../components/MovieLibraryCard';
import { ScreenTopCenter } from '../../../components/ui/ScreenTopCenter';


type LibraryTab = 'Rented' | 'Cart' | 'Favorite';

export interface LibraryMovie {
    id: string;
    title: string;
    poster: string;
    expiresAt?: string | null;
    isRented?: boolean;
}

interface LibraryScreenProps {
    rentedMovies?: LibraryMovie[];
    cartMovies?: LibraryMovie[];
    favoriteMovies?: LibraryMovie[];
    loading?: boolean;
    onExtend?: (movie: LibraryMovie) => void;
    onRent?: (movie: LibraryMovie) => void;
    onRemove?: (movie: LibraryMovie, tab: LibraryTab) => void;
    onMoviePress?: (movie: LibraryMovie) => void;
}

export function MovieLibraryScreen({
    rentedMovies = [],
    cartMovies = [],
    favoriteMovies = [],
    loading = false,
    onExtend,
    onRent,
    onRemove,
    onMoviePress,
}: LibraryScreenProps) {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [activeTab, setActiveTab] = useState<LibraryTab>('Rented');

    const moviesByTab: Record<LibraryTab, LibraryMovie[]> = {
        Rented: rentedMovies,
        Cart: cartMovies,
        Favorite: favoriteMovies,
    };

    const movies = moviesByTab[activeTab];

    return (
        <SafeAreaView
            className="flex-1 bg-black"
            style={{ paddingTop: insets.top }}
        >
            <View className="px-4 pt-4">
                <ScreenTopCenter title="Library" />

                {/* Tabs */}
                <View className="mt-14 flex-row gap-3">
                    {(['Rented', 'Cart', 'Favorite'] as LibraryTab[]).map(
                        (tab) => {
                            const selected = activeTab === tab;

                            return (
                                <TouchableOpacity
                                    key={tab}
                                    onPress={() => setActiveTab(tab)}
                                    activeOpacity={0.8}
                                    className={`flex-1 items-center justify-center rounded-xl py-4 ${selected
                                        ? 'bg-primary'
                                        : 'bg-neutral-900'
                                        }`}
                                >
                                    <Text className="text-lg font-bold text-white">
                                        {tab}
                                    </Text>
                                </TouchableOpacity>
                            );
                        },
                    )}
                </View>
            </View>

            <ScrollView
                className="mt-6"
                contentContainerStyle={{
                    paddingBottom: insets.bottom + 24,
                }}
                showsVerticalScrollIndicator={false}
            >
                <Text className="mb-5 px-5 text-xl font-semibold text-white">
                    {activeTab === 'Rented'
                        ? 'Your rented movies'
                        : activeTab === 'Cart'
                            ? 'Your cart'
                            : 'Your favorite movies'}
                </Text>

                {loading ? (
                    <ActivityIndicator
                        size="large"
                        color="#EF233C"
                        className="mt-10"
                    />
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

                        <Text className="mt-4 text-center text-lg text-neutral-400">
                            {activeTab === 'Rented'
                                ? 'You have no rented movies yet.'
                                : activeTab === 'Cart'
                                    ? 'Your cart is empty.'
                                    : 'You have no favorite movies yet.'}
                        </Text>
                    </View>
                ) : (
                    <View className="flex-row flex-wrap">
                        {movies.map((movie) => (
                            <MovieLibraryCard
                                key={movie.id}
                                movie={movie}
                                tab={activeTab}
                                onExtend={onExtend}
                                onRent={onRent}
                                onRemove={onRemove}
                                onMoviePress={onMoviePress}
                            />
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}