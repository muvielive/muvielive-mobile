import React, { useEffect, useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    Image,
} from 'react-native';



type LibraryTab = 'Rented' | 'Cart' | 'Favorite';

export interface LibraryMovie {
    id: string;
    title: string;
    poster: string;
    expiresAt?: string | null;
    isRented?: boolean;
}

function getRemainingTime(expiresAt?: string | null): number {
    if (!expiresAt) return 0;

    return Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000),
    );
}

function formatCountdown(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [
        String(hours).padStart(2, '0'),
        String(minutes).padStart(2, '0'),
        String(seconds).padStart(2, '0'),
    ].join(':');
}


export function MovieLibraryCard({
    movie,
    tab,
    onExtend,
    onRent,
    onRemove,
    onMoviePress,
}: {
    movie: LibraryMovie;
    tab: LibraryTab;
    onExtend?: (movie: LibraryMovie) => void;
    onRent?: (movie: LibraryMovie) => void;
    onRemove?: (movie: LibraryMovie, tab: LibraryTab) => void;
    onMoviePress?: (movie: LibraryMovie) => void;
}) {
    const [remaining, setRemaining] = useState(() =>
        getRemainingTime(movie.expiresAt),
    );

    useEffect(() => {
        const updateCountdown = () => {
            setRemaining(getRemainingTime(movie.expiresAt));
        };

        updateCountdown();

        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [movie.expiresAt]);

    const isActiveRental = tab === 'Rented' && remaining > 0;

    return (
        <View className="w-1/2 px-2 mb-8">
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onMoviePress?.(movie)}
            >
                <Image
                    source={{ uri: movie.poster }}
                    className="w-full rounded-3xl bg-neutral-900"
                    style={{ aspectRatio: 0.68 }}
                    resizeMode="cover"
                />

                <Text
                    className="mt-3 text-xl font-bold uppercase text-white"
                    numberOfLines={1}
                >
                    {movie.title}
                </Text>
            </TouchableOpacity>

            {tab === 'Rented' && (
                <>
                    <Text className="mt-2 text-base text-white">
                        <Text className="font-semibold text-red-500">
                            {isActiveRental ? 'Rented' : 'Rent'}
                        </Text>
                        {' : '}
                        {isActiveRental ? 'for 72 Hours' : 'Expired'}
                    </Text>

                    <Text className="mt-1 text-base text-white">
                        Countdown:{' '}
                        <Text className="text-red-500">
                            {formatCountdown(remaining)}
                        </Text>
                    </Text>
                </>
            )}

            <View className="mt-3 flex-row flex-wrap items-center gap-2">
                {tab === 'Rented' && isActiveRental && onExtend ? (
                    <TouchableOpacity
                        className="rounded-full bg-red-600 px-5 py-2"
                        onPress={() => onExtend(movie)}
                        activeOpacity={0.8}
                    >
                        <Text className="text-base font-semibold text-white">
                            Extend
                        </Text>
                    </TouchableOpacity>
                ) : onRent && (tab !== 'Rented' || !isActiveRental) ? (
                    <TouchableOpacity
                        className="rounded-full bg-red-600 px-5 py-2"
                        onPress={() => onRent(movie)}
                        activeOpacity={0.8}
                    >
                        <Text className="text-base font-semibold text-white">
                            Rent
                        </Text>
                    </TouchableOpacity>
                ) : null}

                {onRemove &&
                ((tab === 'Rented' && !isActiveRental) ||
                    tab === 'Cart' ||
                    tab === 'Favorite') ? (
                    <TouchableOpacity
                        className="rounded-full bg-neutral-800 px-5 py-2"
                        onPress={() => onRemove(movie, tab)}
                        activeOpacity={0.8}
                    >
                        <Text className="text-base font-semibold text-white">
                            Remove
                        </Text>
                    </TouchableOpacity>
                ) : null}
            </View>
        </View>
    );
}