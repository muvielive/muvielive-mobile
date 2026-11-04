import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

import type { Movie } from '../api/movie.types';
import type { UserStackParamList } from '../../../navigation/type';
import { getMediaUrl } from '../../../lib/utils';
import TokenIcon from '../../../../../assets/icons/token.png';
import { formatNumber, getApiErrorMessage } from '../../../lib/utils';
import { useConfirmRental, useMovie, useRentMovie } from '../hooks';
import AppActivityIndicator from '../../../components/ui/AppActivityIndicator';
import ResponseNotifier, { ResponseType } from '../../../components/ui/ResponseNotifier';
import { useAuthStore } from '../../auth/store/auth.store';
import { useWallet } from '../../user/hooks';
import BottomSheetModal from '../../../components/ui/BottomSheetModal';

interface MovieMetaProps {
  movie: Movie;
}

type WalletNavigationProp = NativeStackNavigationProp<
  UserStackParamList
>;

export function MovieMeta({ movie }: MovieMetaProps) {
  const navigation = useNavigation<
    NativeStackNavigationProp<UserStackParamList, 'Movie'>
  >();
  const releaseYear = movie.details.release_date?.slice(0, 4);
  const runtime = movie.details.runtime_minutes;
  const ageRating = movie.details.age_rating;
  const overview = movie.description || movie.details.overview;
  const [expanded, setExpanded] = useState(false);
  const confirmRental = useConfirmRental(movie.id);
  const rentMovie = useRentMovie(movie.id);
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const authWallet = useAuthStore(state => state.wallet);
  const { data: wallet } = useWallet();
  const wallet_balance = wallet?.balance ?? authWallet?.balance ?? 0;
  const mediaUrl = getMediaUrl(movie.id, "thumbnail");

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

  const handleConfirmRental = async () => {
    try {
      const response = await confirmRental.mutateAsync();

      const rental = response.data;

      if (rental?.status === 'active') {
        navigation.navigate('MovieStream', { movieId: movie.id })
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
        type: 'warning',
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

  const handleNotifierAction = () => {
    const action = notifier.action;

    setNotifier((prev) => ({ ...prev, visible: false }));

    if (action === 'rent') {
      handleModal("Rent Movie Access", `Rent this movie for ${movie.rental_hours}`)
    } else if (action === 'extend') {
      handleModal("Extend Movie Rental", `Extend this movie rental access for ${movie.extension_hours}`)
    }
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
      handleConfirmRental()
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
    <View className="flex-1 px-4 pt-4">

      <Text className="text-4xl font-monsura-black font-semibold text-white">
        {movie.title}
      </Text>

      <View className="mt-4 flex-row items-center justify-between">
        <View className="flex-row items-center">
          {releaseYear &&
            <>
              <Text className="text-white">
                {releaseYear}
              </Text>

              <Text className="mx-2 text-white">
                •
              </Text>
            </>
          }
          <Text className="text-white">
            {runtime ? `${runtime} min` : ''}
          </Text>

          <View className="bg-gray border border-white rounded-sm py-0.5 px-1 ml-2">
            <Text className="text-white text-[11px]">
              {ageRating}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-1">
          <Image source={TokenIcon} className="h-4 w-4" />
          <Text className="text-white text-2xl font-bold">
            {formatNumber(movie.price)}
          </Text>
        </View>
      </View>
      <View className="mt-5 flex-row gap-3">
        <Pressable
          className="h-14 flex-1 overflow-hidden rounded-lg"
          onPress={handleConfirmRental}
          disabled={confirmRental.isPending}
        >
          <LinearGradient
            colors={['#DD171E', '#FF323E']}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {confirmRental.isPending ? (
              <AppActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Ionicons name="play" size={24} color="#ffffff" />

                <Text className="ml-2 font-bold text-xl text-white">
                  Play
                </Text>
              </>
            )}
          </LinearGradient>
        </Pressable>

      </View>
      <View className="mt-2">
        <Text
          className="leading-6 text-white text-lg"
          numberOfLines={expanded ? undefined : 3}
        >
          {overview}
        </Text>

        <TouchableOpacity onPress={() => setExpanded(!expanded)}>
          <Text className="mt-1 text-primary text-base font-semibold">
            {expanded ? 'Show less' : 'Show more'}
          </Text>
        </TouchableOpacity>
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
        onButtonPress={handleNotifierAction}
      />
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
                source={{ uri: mediaUrl ?? '' }}
                className="rounded-3xl bg-neutral-900 w-36 h-40"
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
                <Text className="text-white text-2xl font-bold">{formatNumber(movie.price)}</Text>
              </View>
            </View>
            <View className="flex-row items-center justify-between gap-1">
              <Text className="text-white/40">Wallet Balance: </Text>
              <View className="flex-row items-center justify-between gap-1 mt-1">
                {(parseFloat(movie.price) > Number(wallet_balance)) &&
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
            disabled={rentMovie.isPending || (parseFloat(movie.price) > Number(wallet_balance))}
          >
            <Text className="text-center text-xl font-bold text-primary">
              {rentMovie.isPending ? 'Renting...' : 'Rent Now'}
            </Text>
          </TouchableOpacity>
        </View>
      </BottomSheetModal>
    </View>
  );
}