
import React, { memo, useCallback, useState } from 'react';

import {
    FlatList,
    View,
    Text,
    TouchableOpacity,
    Image,
    type ListRenderItem,
    type StyleProp,
    type ViewStyle,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import TokenIcon from '../../../../../assets/icons/token.png';

import { formatNumber, getApiErrorMessage } from '../../../lib/utils';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import GradientButton from '../../../components/ui/GradientButton';
import { ResponseNotifier } from '../../../components/ui/ResponseNotifier';

import { useRentMovie } from '../hooks';
import { useWallet } from '../../user/hooks';
import { useAuthStore } from '../../auth/store/auth.store';

import type { ResponseType } from '../../../components/ui/ResponseNotifier';
import type { UserStackParamList } from '../../../navigation/type';
import type { Movie } from '../api/movie.types';
import Ionicons from 'react-native-vector-icons/Ionicons';

type WalletNavigationProp = NativeStackNavigationProp<UserStackParamList>;

interface MovieGridProps {
    movie: Movie;
    onMoviePress?: (movie: Movie) => void;
}

interface MovieGridListProps {
    movies: Movie[];
    columns?: number;
    onMoviePress?: (movie: Movie) => void;
    refreshing?: boolean;
    onRefresh?: () => void;
    ListEmptyComponent?: React.ReactElement | null;
    contentContainerStyle?: StyleProp<ViewStyle>;
}

// Individual movie card
const MovieGridItem = memo(function MovieGridItem({
    movie,
    onMoviePress,
}: MovieGridProps) {

    const rentMovie = useRentMovie(movie.id);

    const [visible, setVisible] = useState(false);

    const authWallet = useAuthStore(state => state.wallet);
    const { data: wallet } = useWallet();

    const navigation = useNavigation<WalletNavigationProp>();
    const authenticated = useAuthStore(state => state.authenticated);
    const walletBalance = wallet?.balance ?? authWallet?.balance ?? 0;
    const rentalPrice = Number(movie.rental_price ?? movie.price ?? 0);
    const insufficientBalance = Number(walletBalance) < Number(rentalPrice);
    const [isFavorite, setIsFavorite] = useState(false);
    
    const handleFavorite = useCallback(() => {
        if (!authenticated) {
            navigation.navigate('Login');
            return;
        }

        setIsFavorite(previous => !previous);
    }, [authenticated, navigation]);

    const [notifier, setNotifier] = useState<{
        visible: boolean;
        type: ResponseType;
        title: string;
        message: string;
    }>({
        visible: false,
        type: 'info',
        title: '',
        message: '',
    });

    const showNotifier = useCallback((
        type: ResponseType,
        title: string,
        message: string,
    ) => {
        setNotifier({
            visible: true,
            type,
            title,
            message,
        });
    }, []);

    const handleRent = useCallback(async () => {
        try {
            await rentMovie.mutateAsync(movie.id);

            setVisible(false);

            showNotifier(
                'success',
                'Rental successful',
                'Your movie is ready to watch.',
            );
        } catch (error: unknown) {
            showNotifier(
                'error',
                'Rental failed',
                getApiErrorMessage(error, 'Movie rental failed'),
            );
        }
    }, [movie.id, rentMovie, showNotifier]);

    const poster = movie.poster_url
        ?? movie.thumbnail_url
        ?? 'https://picsum.photos/300/450';

    return (
        <View className="flex-1 px-1.5 mb-6">

            {/* Movie poster and title */}
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onMoviePress?.(movie)}
            >
                <Image
                    source={{ uri: poster }}
                    className="w-full rounded-xl bg-neutral-900"
                    style={{ aspectRatio: 0.68 }}
                    resizeMode="cover"
                />

                <Text
                    className="mt-2 text-sm font-bold uppercase text-white"
                    numberOfLines={1}
                >
                    {movie.title}
                </Text>
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleFavorite}
                    className="absolute bottom-3 right-3 h-9 w-9 items-center justify-center rounded-full bg-black/60"
                    hitSlop={8}
                >
                    <Ionicons
                        name={isFavorite ? 'heart' : 'heart-outline'}
                        size={21}
                        color={isFavorite ? '#EF233C' : '#FFFFFF'}
                    />
                </TouchableOpacity>
            </TouchableOpacity>

            {/* Movie rental price */}
            <View className="flex-row items-center mt-1">
                <Text className="text-xs text-primary mr-1">
                    Rent:
                </Text>

                <Image
                    source={TokenIcon}
                    className="h-3 w-3"
                />

                <Text className="text-xs text-white ml-1">
                    {formatNumber(parseInt(movie.price, 10))}
                </Text>
            </View>

            {/* Rent button */}
            <View className="w-full items-center justify-center mt-2">
                <GradientButton
                    title="Rent Movie"
                    onPress={() => setVisible(true)}
                    className="w-full items-center justify-center rounded-full bg-red-600"
                    textClassName="text-sm"
                    size="xs"
                />
            </View>

            {/* Rental confirmation */}
            <BottomSheetModal
                visible={visible}
                onClose={() => setVisible(false)}
                title="Rent Movie"
                subtitle={`Rent movie for ${movie.rental_hours} hours`}
                height="30%"
                backgroundColor="#282626"
                topRadius={38}
            // headerClass="px-4"
            >
                <View className="flex-1 px-4 mt-4">

                    <View className="flex-col">

                        <View className="flex-row items-center justify-center mb-4">
                            <Image
                                source={{ uri: poster }}
                                className="rounded-3xl bg-neutral-900 w-36 h-38"
                                resizeMode="cover"
                            />
                        </View>

                        <View className="flex-row items-center justify-between gap-2">
                            <Text className="text-white/70">
                                Movie Title:
                            </Text>

                            <Text className="text-white text-xl font-bold">
                                {movie.title}
                            </Text>
                        </View>

                        <View className="flex-row items-center justify-between gap-1 mt-1">
                            <Text className="text-white/70">
                                Rent for:
                            </Text>

                            <View className="flex-row items-center gap-1">
                                <Image
                                    source={TokenIcon}
                                    className="h-4 w-4"
                                />

                                <Text className="text-white text-xl font-bold">
                                    {formatNumber(rentalPrice)}
                                </Text>
                            </View>
                        </View>

                        <View className="flex-row items-center justify-between gap-1">
                            <Text className="text-white/60">
                                Wallet Balance:
                            </Text>

                            <View className="flex-row items-center gap-1 mt-1">

                                {insufficientBalance && (
                                    <TouchableOpacity
                                        onPress={() => {
                                            setVisible(false);
                                            navigation.navigate('Topup');
                                        }}
                                        className="mr-4"
                                    >
                                        <Text className="text-primary">
                                            Top Up
                                        </Text>
                                    </TouchableOpacity>
                                )}

                                <Image
                                    source={TokenIcon}
                                    className="h-3 w-3"
                                />

                                <Text className="text-white/80 text-xl font-bold">
                                    {formatNumber(walletBalance)}
                                </Text>
                            </View>
                        </View>

                    </View>

                    <View className="w-full flex self-center items-center justify-center mt-8">
                        <GradientButton
                            title={rentMovie.isPending
                                ? 'Renting...'
                                : insufficientBalance
                                    ? 'Insufficient Balance'
                                    : 'Continue'}
                            onPress={handleRent}
                            className="w-full rounded-xl"
                            textClassName="text-xl"
                            size="md"
                        />
                    </View>

                </View>
            </BottomSheetModal>

            {/* Response notifier */}
            <ResponseNotifier
                visible={notifier.visible}
                type={notifier.type}
                title={notifier.title}
                message={notifier.message}
                onClose={() => setNotifier(previous => ({
                    ...previous,
                    visible: false,
                }))}
                onNavigate={() => navigation.navigate('Topup')}
                buttonText="Close"
                buttonText2="Top Up"
            />

        </View>
    );
});

// Movie grid list
export const MovieGrid = memo(function MovieGrid({
    movies,
    columns = 3,
    onMoviePress,
    refreshing = false,
    onRefresh,
    ListEmptyComponent,
    contentContainerStyle,
}: MovieGridListProps) {

    const renderItem = useCallback<ListRenderItem<Movie>>(
        ({ item }) => (
            <MovieGridItem
                movie={item}
                onMoviePress={onMoviePress}
            />
        ),
        [onMoviePress],
    );

    const keyExtractor = useCallback(
        (item: Movie) => item.id,
        [],
    );

    return (
        <FlatList
            data={movies}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            numColumns={columns}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={
                columns > 1
                    ? {
                        justifyContent: 'space-between',
                        gap: 6,
                    }
                    : undefined
            }
            contentContainerStyle={{
                paddingTop: 8,
                paddingBottom: 8,
            }}
            ListEmptyComponent={ListEmptyComponent ?? undefined}
        />
    );
});
