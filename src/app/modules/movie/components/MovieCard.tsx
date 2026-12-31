
import React, { useState, useCallback } from 'react';

import {
    View,
    Image,
    TouchableOpacity,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Ionicons from 'react-native-vector-icons/Ionicons';

import { useAuthStore } from '../../auth/store/auth.store';
import type { AppStackParamList } from '../../../navigation/type';

interface Props {
    movieId: string;
    mediaUrl?: string | null;
}

type HomeNavigationProp = NativeStackNavigationProp<AppStackParamList>;

export function MovieCard({ movieId, mediaUrl }: Props) {
    const authenticated = useAuthStore(state => state.authenticated);
    const navigation = useNavigation<HomeNavigationProp>();

    const [isFavorite, setIsFavorite] = useState(false);

    const handleMovieNav = useCallback(() => {
        if (authenticated) {
            navigation.navigate('Movie', { movieId });
        } else {
            navigation.navigate('Login');
        }
    }, [authenticated, movieId, navigation]);

    const handleFavorite = useCallback(() => {
        if (!authenticated) {
            navigation.navigate('Login');
            return;
        }

        setIsFavorite(previous => !previous);
    }, [authenticated, navigation]);

    return (
        <TouchableOpacity
            className="mx-1.5 h-40 w-28 overflow-hidden rounded-2xl"
            activeOpacity={0.9}
            onPress={handleMovieNav}
        >
            <Image
                source={{
                    uri: mediaUrl || 'https://picsum.photos/300/450',
                }}
                className="h-full w-full"
                resizeMode="cover"
            />

            {/* Favorite Button */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleFavorite}
                className="absolute bottom-2 right-2 h-9 w-9 items-center justify-center rounded-full bg-black/60"
                hitSlop={8}
            >
                <Ionicons
                    name={isFavorite ? 'heart' : 'heart-outline'}
                    size={21}
                    color={isFavorite ? '#EF233C' : '#FFFFFF'}
                />
            </TouchableOpacity>
        </TouchableOpacity>
    );

}
