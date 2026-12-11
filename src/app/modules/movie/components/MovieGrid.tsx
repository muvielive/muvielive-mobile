import React, { useEffect, useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    Image,
} from 'react-native';

import TokenIcon from '../../../../../assets/icons/token.png';
import { formatNumber, getApiErrorMessage } from '../../../lib/utils';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';
import { useRentMovie } from '../hooks';
import { useWallet } from '../../user/hooks';
import { useAuthStore } from '../../auth/store/auth.store';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { UserStackParamList } from '../../../navigation/type';
import { ResponseNotifier } from '../../../components/ui/ResponseNotifier';
import type { ResponseType } from '../../../components/ui/ResponseNotifier';
import { Movie } from '../api/movie.types';

// export interface Movie {
//     id: string;
//     title: string;
//     poster: string;
//     expiresAt?: string | null;
//     rentalStatus?: string;
//     isRented?: boolean;
//     rentalId?: string;
//     rental_hours: number;
//     rental_price: string;
// }

type WalletNavigationProp = NativeStackNavigationProp<
    UserStackParamList
>;


export function MovieGrid({
    movie,
    onMoviePress,
}: {
    movie: Movie;
    onMoviePress?: (movie: Movie) => void;
}) {

    const rentMovie = useRentMovie(movie.id);
    const [visible, setVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const authWallet = useAuthStore(state => state.wallet);
    const { data: wallet } = useWallet();
    const navigation = useNavigation<WalletNavigationProp>();
    const wallet_balance = wallet?.balance ?? authWallet?.balance ?? 0;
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

    const showNotifier = (
        type: ResponseType,
        title: string,
        message: string,
    ) => {
        setNotifier({ visible: true, type, title, message });
    };

    const handleRent = async () => {
        if (!movie) {
            return;
        }

        try {
            await rentMovie.mutateAsync(movie.id);
            showNotifier(
                'success',
                'Rental successful',
                'Your movie is ready to watch.',
            );
            setVisible(false);
        } catch (error: unknown) {
            showNotifier(
                'error',
                'Rental failed',
                getApiErrorMessage(error, 'Movie rental failed'),
            );
        }
    }

    const handleModal = async (title: string, subtitle: string) => {

        setTitle(title)
        setSubtitle(subtitle)

        setVisible(true)
    }

    return (
        <View className="flex-1 px-1.5 mb-6">
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => onMoviePress?.(movie)}
            >
                <Image
                    source={{ uri: movie.poster_url ?? movie.thumbnail_url }}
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
            </TouchableOpacity>

            <View className="flex-row items-center mt-1">
                <Text className="text-xs text-primary mr-1">Rent:</Text>
                <Image source={TokenIcon} className="h-3 w-3" />
                <Text className="text-xs text-white ml-1">
                    {formatNumber(parseInt(movie.rental_price, 10))}
                </Text>
            </View>

            <TouchableOpacity
                className="mt-2 w-full items-center justify-center rounded-full bg-red-600 py-2"
                onPress={() =>
                    handleModal(
                        'Rent Movie',
                        `Rent movie for ${movie.rental_hours} hours`,
                    )
                }
                activeOpacity={0.8}
            >
                <Text className="text-xs font-semibold text-white">
                    Rent
                </Text>
            </TouchableOpacity>

            {/* Keep your existing BottomSheetModal and ResponseNotifier here */}
            <BottomSheetModal
                visible={visible}
                onClose={() => {
                    setVisible(false);
                    setTitle('');
                }}
                title={title}
                subtitle={subtitle}
                height="48%"
                backgroundColor="#111827"
            >
                <View className="flex-1">
                    <View className="flex-col">
                        <View className="flex-row items-center justify-center gap-2 mb-4">
                            <Image
                                source={{ uri: movie.poster }}
                                className="rounded-3xl bg-neutral-900 w-36 h-38"
                                resizeMode="cover"
                            />
                        </View>
                        <View className="flex-row items-center justify-between gap-2">
                            <Text className="text-white/50">Movie Title: </Text>
                            <Text className="text-white text-2xl font-bold">{movie.title}</Text>
                        </View>
                        <View className="flex-row items-center justify-between gap-1 mt-1">
                            <Text className="text-white/50">Rent for: </Text>
                            <View className="flex-row items-center gap-1">
                                <Image source={TokenIcon} className="h-4 w-4" />
                                <Text className="text-white text-2xl font-bold">{formatNumber(movie.rental_price)}</Text>
                            </View>
                        </View>
                        <View className="flex-row items-center justify-between gap-1">
                            <Text className="text-white/40">Wallet Balance: </Text>
                            <View className="flex-row items-center justify-between gap-1 mt-1">
                                {(parseFloat(movie.rental_price) > Number(wallet_balance)) &&
                                    <TouchableOpacity onPress={() => navigation.navigate("Topup")}
                                        className="mr-4"
                                    >
                                        <Text className="text-primary">Top Up</Text>
                                    </TouchableOpacity>
                                }
                                <Image source={TokenIcon} className="h-3 w-3" />
                                <Text className="text-white/80 text-xl font-bold">{formatNumber(wallet_balance)}</Text>
                            </View>
                        </View>
                    </View>
                    <TouchableOpacity
                        className="mt-6 rounded-xl bg-white p-4"
                        onPress={handleRent}
                        disabled={rentMovie.isPending}
                    >
                        <Text className="text-center text-xl font-bold text-primary">
                            {rentMovie.isPending ? 'Renting...' : 'Continue'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </BottomSheetModal>
            {Number(wallet_balance) < Number(movie.rental_price) ? (
                <ResponseNotifier
                    visible={notifier.visible}
                    type={notifier.type}
                    title={notifier.title}
                    message={notifier.message}
                    onClose={() =>
                        setNotifier(previous => ({
                            ...previous,
                            visible: false,
                        }))
                    }
                    onNavigate={() => {
                        navigation.navigate('Topup')
                    }}
                    buttonText="Close"
                    buttonText2="Top Up"
                />
            ) : (
                <ResponseNotifier
                    visible={notifier.visible}
                    type={notifier.type}
                    title={notifier.title}
                    message={notifier.message}
                    onClose={() =>
                        setNotifier(previous => ({
                            ...previous,
                            visible: false,
                        }))
                    }
                    onNavigate={() => {
                        navigation.navigate('Topup')
                    }}
                    buttonText="Close"
                    buttonText2="Top Up"
                />
            )}
        </View>

    );
}