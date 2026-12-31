import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Pressable,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
    type ListRenderItemInfo,
} from "react-native";

import Video from "react-native-video";
import LinearGradient from "react-native-linear-gradient";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import IconTextButton from "../../../components/utils/IconTextButton";
import TokenIcon from '../../../../../assets/icons/token.png';
import type { AuthStackParamList } from "../../../navigation/type";
import { Movie } from "../../movie/api/movie.types";
import { useFilterMovies } from "../../movie/hooks";
import { useAuthStore } from "../../auth/store/auth.store";
import { formatNumber, getApiErrorMessage, getMediaUrl, getVideoUrl } from "../../../lib/utils";
import { MovieApi } from "../../movie/api/movie.api";
import ResponseNotifier, { ResponseType } from "../../../components/ui/ResponseNotifier";
import BottomSheetModal from "../../../components/ui/BottomSheetModal";
import { useWallet } from "../../user/hooks";
import AppActivityIndicator from "../../../components/ui/AppActivityIndicator";
import GradientButton from "../../../components/ui/GradientButton";

type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

const AUTO_SCROLL_INTERVAL = 8000;

export function HeroBanner() {
    const { width, height } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<HomeNavigationProp>();
    const isFocused = useIsFocused();

    const authenticated = useAuthStore((state) => state.authenticated);

    const { movies = [], isLoading, isError } = useFilterMovies("hero", 20);
    const listRef = useRef<FlatList<Movie>>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [loadedTrailers, setLoadedTrailers] = useState<Set<string>>(
        new Set(),
    );
    const [isRenting, setIsRenting] = useState(false);
    const [visible, setVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');
    const authWallet = useAuthStore(state => state.wallet);
    const { data: wallet } = useWallet();
    const wallet_balance = wallet?.balance ?? authWallet?.balance ?? 0;
    const [notifier, setNotifier] = useState<{
        visible: boolean;
        type: ResponseType;
        title: string;
        message: string;
        buttonText: string;
        action: string | null;
    }>({
        visible: false,
        type: 'info',
        title: '',
        message: '',
        buttonText: 'Okay',
        action: null as null | 'rent' | 'extend',
    });

    const showNotifier = (
        type: ResponseType,
        title: string,
        message: string,
    ) => {
        setNotifier(previous => ({
            ...previous,
            visible: true,
            type,
            title,
            message,
        }));
    };

    const heroHeight = Math.min(height * 0.72, 680);

    const heroMovies = useMemo(
        () => movies.filter((movie) => movie.status === "ready"),
        [movies],
    );

    const activeMovie = heroMovies[activeIndex];

    // Keep the active index valid when the query results change.
    useEffect(() => {
        setActiveIndex(0);
        listRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, [heroMovies.length]);

    // Automatically move to the next movie.
    useEffect(() => {
        if (!isFocused || heroMovies.length < 2) {
            return;
        }

        const timer = setInterval(() => {
            setActiveIndex((current) => {
                const next = (current + 1) % heroMovies.length;

                listRef.current?.scrollToOffset({
                    offset: next * width,
                    animated: true,
                });

                return next;
            });
        }, AUTO_SCROLL_INTERVAL);

        return () => clearInterval(timer);
    }, [isFocused, heroMovies.length, width]);

    const handleScrollEnd = useCallback(
        (event: {
            nativeEvent: { contentOffset: { x: number } };
        }) => {
            const nextIndex = Math.round(
                event.nativeEvent.contentOffset.x / width,
            );

            setActiveIndex(
                Math.max(0, Math.min(nextIndex, heroMovies.length - 1)),
            );
        },
        [width, heroMovies.length],
    );

    const scrollToMovie = useCallback(
        (index: number) => {
            listRef.current?.scrollToOffset({
                offset: index * width,
                animated: true,
            });

            setActiveIndex(index);
        },
        [width],
    );

    const handleConfirmRental = async (movieId: string) => {
        try {
            const response = await MovieApi.confirmRental(movieId);

            const rental = response.data.data;

            if (rental?.status === 'active') {
                navigation.navigate('MovieStream', { movieId: movieId })
                return;
            }

            if (rental?.status === 'expired') {
                setNotifier({
                    visible: true,
                    type: 'warning',
                    title: 'Rental expired',
                    message: 'Your rental has expired. Extend your access to continue watching.',
                    buttonText: 'Extend Rental',
                    action: 'extend',
                });
                return;
            }

            setNotifier({
                visible: true,
                type: 'error',
                title: 'No Rental Access',
                message: rental?.message ?? "Sorry! You have not rented this movie.",
                buttonText: 'Rent Movie',
                action: 'rent'
            });

        } catch (error: unknown) {

            setNotifier({
                visible: true,
                type: 'error',
                title: 'Unable to confirm rental',
                message: getApiErrorMessage(error, 'Something went wrong. Please try again.'),
                buttonText: 'Okay',
                action: null,
            });
        }
    };


    const handleNotifierAction = (movie: Movie) => {
        const action = notifier.action;

        setNotifier((prev) => ({ ...prev, visible: false }));

        if (action === 'rent') {
            handleModal("Rent Movie Access", `Rent this movie for ${movie.rental_hours}`)
        } else if (action === 'extend') {
            handleModal("Extend Movie Rental", `Extend this movie rental access for ${movie.extension_hours}`)
        }
    };

    const handleRent = async (movieId: string) => {
        setIsRenting(true);
        try {
            const response = await MovieApi.rentMovie(movieId);
            const rental = response.data.data;
            if (rental.status) {
                showNotifier(
                    'success',
                    'Rental successful',
                    'Your movie is ready to watch.',
                );
                setVisible(false);
                handleConfirmRental(movieId)
            } else {
                showNotifier(
                    'error',
                    'Movie Rental failed',
                    'Movie rental failed! Please try again later.',
                );
            }
            setIsRenting(false);
        } catch (error: unknown) {
            showNotifier(
                'error',
                'Rental failed',
                getApiErrorMessage(error, 'Movie rental failed'),
            );
            setIsRenting(false);
        }
    }

    const handleModal = async (title: string, subtitle: string) => {

        setTitle(title)
        setSubtitle(subtitle)

        setVisible(true)
    }

    const handleWatch = (movieId: string) => {
        if (!movieId) return;
        if (authenticated) {
            navigation.navigate("Movie", { movieId: movieId });
        } else {
            navigation.navigate("Login");
        }
    };

    if (isLoading) {
        return (
            <View
                className="items-center justify-center bg-black"
                style={{ height: heroHeight }}
            >
                <AppActivityIndicator size="large" color="#ffffff" />
            </View>
        );
    }

    if (isError || heroMovies.length === 0) {
        return null;
    }

    const renderMovie = ({ item }: ListRenderItemInfo<Movie>) => {
        const details = item.details;

        const posterUri =
            getMediaUrl(item.id, "poster") ||
            getMediaUrl(item.id, "thumb");

        const trailerUri = getVideoUrl(item.id, "trailer");

        const isActive = item.id === activeMovie?.id;
        const trailerLoaded = loadedTrailers.has(item.id);

        return (
            <View style={{ width, height: heroHeight }}>
                {/* Background trailer */}
                {!!trailerUri && (
                    <Video
                        key={`${item.id}-${trailerUri}`}
                        source={{ uri: trailerUri }}
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                        }}
                        resizeMode="cover"
                        muted
                        repeat
                        paused={!isActive || !isFocused}
                        controls={false}
                        playInBackground={false}
                        playWhenInactive={false}
                        onReadyForDisplay={() => {
                            setLoadedTrailers((previous) => {
                                const next = new Set(previous);
                                next.add(item.id);
                                return next;
                            });
                        }}
                        onError={(error) => {
                            console.warn(
                                `Trailer playback failed for ${item.title}:`,
                                error,
                            );

                            setLoadedTrailers((previous) => {
                                const next = new Set(previous);
                                next.delete(item.id);
                                return next;
                            });
                        }}
                    />
                )}

                {/* Show the poster only as a fallback or while this slide is inactive. */}
                {posterUri && (!trailerLoaded || !isActive) ? (
                    <Image
                        source={{ uri: posterUri }}
                        resizeMode="cover"
                        className="absolute inset-0 h-auto w-full"
                    />
                ) : !posterUri ? (
                    <View className="absolute inset-0 bg-neutral-900" />
                ) : null}

                <LinearGradient
                    pointerEvents="none"
                    colors={[
                        "rgba(0,0,0,0.75)",
                        "rgba(0,0,0,0.35)",
                        "transparent",
                    ]}
                    locations={[0, 0.45, 1]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: "45%",
                    }}
                />
                <LinearGradient
                    pointerEvents="none"
                    colors={[
                        "transparent",
                        "rgba(0,0,0,0.45)",
                        "rgba(0,0,0,0.88)",
                    ]}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: "75%",
                    }}
                />

                {/* Movie information */}
                <View
                    className="flex-1 justify-end px-5"
                    style={{ paddingBottom: Math.min(insets.bottom, 6) }}
                >
                    <Text
                        numberOfLines={2}
                        className="text-center text-4xl font-bold uppercase text-white"
                        style={{
                            textShadowColor: "rgba(0,0,0,0.8)",
                            textShadowOffset: { width: 0, height: 2 },
                            textShadowRadius: 8,
                        }}
                    >
                        {item.title}
                    </Text>

                    {/* Movie metadata */}
                    <View className="mt-4 flex-row flex-wrap items-center justify-center">
                        {[
                            details?.release_date || null,
                            details?.genre || null,
                            details?.runtime_minutes
                                ? `${details.runtime_minutes} min`
                                : null,
                        ]
                            .filter(Boolean)
                            .map((value, index) => (
                                <React.Fragment key={`${value}-${index}`}>
                                    {index > 0 && (
                                        <Text className="mx-2 text-white font-bold">•</Text>
                                    )}
                                    <Text className="text-sm font-bold text-white">
                                        {value}
                                    </Text>
                                </React.Fragment>
                            ))}
                    </View>

                    {/* Movie description */}
                    {details?.tagline && (
                        <Text
                            numberOfLines={3}
                            className="mt-4 text-center text-sm leading-6 text-white/90"
                        >
                            {details?.tagline}
                        </Text>
                    )}

                    {/* Actions */}
                    <View className="mt-6 px-4 flex-row justify-center gap-3">
                        {/* <IconTextButton
                            title="Watch Now"
                            icon="play"
                            variant="primary"
                            onPress={() => handleWatch(item.id)}
                        /> */}
                        <View className="w-1/2 flex self-center items-center justify-center">
                            <GradientButton
                                title="Watch Now"
                                onPress={() => handleWatch(item.id)}
                                icon={"play"}
                                iconPosition="left"
                                className="w-full rounded-lg"
                                textClassName="text-md"
                                size="sm"
                            />
                        </View>

                        <IconTextButton
                            title="Add to Favorite"
                            icon="add"
                            variant="white"
                            onPress={() => {
                                // Connect to your existing favorites action.
                            }}
                            containerClass="rounded-lg"
                        />
                    </View>

                    {/* Interactive pagination */}
                    {heroMovies.length > 1 && (
                        <View className="mt-7 flex-row items-center justify-center">
                            {heroMovies.map((movie, index) => (
                                <Pressable
                                    key={movie.id}
                                    onPress={() => scrollToMovie(index)}
                                    hitSlop={8}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Show ${movie.title}`}
                                    accessibilityState={{ selected: index === activeIndex }}
                                    className={`mx-1 h-2 rounded-full ${index === activeIndex
                                        ? "w-8 bg-white"
                                        : "w-2 bg-white/50"
                                        }`}
                                />
                            ))}
                        </View>
                    )}
                </View>
                <ResponseNotifier
                    visible={notifier.visible}
                    type={notifier.type}
                    title={notifier.title}
                    message={notifier.message}
                    buttonText={notifier.buttonText}
                    onClose={() =>
                        setNotifier((prev) => ({ ...prev, visible: false }))
                    }
                    onButtonPress={() => handleNotifierAction(item)}
                />
                {authenticated &&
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
                            <View className="items-center">
                                <Image
                                    source={{ uri: posterUri ?? '' }}
                                    className="rounded-3xl bg-neutral-900 w-36 h-40"
                                    resizeMode="cover"
                                />
                                <Text className="text-white text-2xl font-bold">{item.title}</Text>
                                <View className="flex-row items-center gap-1 mt-1">
                                    <Text className="text-white/50">Rent for </Text>
                                    <Image source={TokenIcon} className="h-4 w-4" />
                                    <Text className="text-white text-2xl font-bold">{formatNumber(item.price)}</Text>
                                </View>
                                <View className="flex-row items-center gap-1">
                                    <Text className="text-white/40">Wallet Balance: </Text>
                                    <Image source={TokenIcon} className="h-3 w-3" />
                                    <Text className="text-white/80 text-xl font-bold">{formatNumber(wallet_balance)}</Text>
                                    {(parseFloat(item.price) > Number(wallet_balance)) &&
                                        <TouchableOpacity onPress={() => navigation.navigate("Topup")}>
                                            <Text className="text-primary">Top Up</Text>
                                        </TouchableOpacity>
                                    }
                                </View>
                            </View>
                            <TouchableOpacity
                                className="mt-6 rounded-xl bg-white p-4"
                                onPress={() => handleRent(item.id)}
                                disabled={isRenting || (parseFloat(item.price) > Number(wallet_balance))}
                            >
                                <Text className="text-center text-xl font-bold text-primary">
                                    {isRenting ? 'Renting...' : 'Rent Now'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </BottomSheetModal>
                }
            </View>
        );
    };

    return (
        <View style={{ height: heroHeight, width }}>
            <FlatList
                ref={listRef}
                data={heroMovies}
                renderItem={renderMovie}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                bounces={false}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScrollEnd}
                getItemLayout={(_, index) => ({
                    length: width,
                    offset: width * index,
                    index,
                })}
                scrollEventThrottle={16}
                extraData={activeIndex}
            />
        </View>
    );
}