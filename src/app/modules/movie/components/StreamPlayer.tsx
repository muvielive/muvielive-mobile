
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  Image,
  StatusBar,
  Pressable,
  Platform,
} from 'react-native';

import Video, { type VideoRef } from 'react-native-video';
import Slider from '@react-native-community/slider';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from '@react-native-vector-icons/material-design-icons';
import Orientation from 'react-native-orientation-locker';

import Rotate from '../../../../../assets/icons/rotate.png';
import Backward from '../../../../../assets/icons/backward.png';
import Forward from '../../../../../assets/icons/forward.png';
import Previous from '../../../../../assets/icons/previous.png';
import Next from '../../../../../assets/icons/next.png';

import { SettingModal } from './SettingModal';
import { useStream } from '../hooks';
import type { Movie } from '../api/movie.types';
import { getMediaUrl } from '../../../lib/utils';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserStackParamList } from '../../../navigation/type';
import { useWatchProgress } from '../hooks/useWatchProgress';

interface Props {
  movie: Movie | undefined;
  onShowHeader: (headerVisible: boolean) => void;
}

type HomeNavigationProp = NativeStackNavigationProp<
  UserStackParamList,
  'MovieStream'
>;

export function StreamPlayer({ movie, onShowHeader }: Props) {
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation<HomeNavigationProp>();
  // Player states
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [resolution, setResolution] = useState('480p');

  // Playback states
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(
    (movie?.details?.runtime_minutes ?? 0) * 60
  );

  const videoRef = useRef<VideoRef>(null);

  // Refs
  const isSeekingRef = useRef(false);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // Stream
  const {
    data: stream,
    isLoading,
    isError,
  } = useStream(movie?.id, resolution);

  const {
    updateProgress,
    saveProgress,
    restoreProgress,
    onPlaybackPause,
    isSaving,
  } = useWatchProgress({
    movieId: movie?.id,
    duration,
  });

  // Dimensions
  const videoWidth = width;
  const videoHeight = fullscreen ? height : videoWidth;

  const posterUri =
    getMediaUrl(movie?.id, 'poster') ||
    getMediaUrl(movie?.id, 'thumbnail');

  // --------------------------------------------------
  // Orientation
  // --------------------------------------------------

  useEffect(() => {
    Orientation.lockToPortrait();

    return () => {
      Orientation.lockToPortrait();
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (fullscreen) {
      Orientation.lockToPortrait();
      setFullscreen(false);
      onShowHeader(true); // Show the header when exiting fullscreen
    } else {
      setTimeout(() => {
        Orientation.lockToLandscape();
        setFullscreen(true);
        onShowHeader(false);
      }, Platform.OS === 'ios' ? 200 : 50);

    }

    showControls();
  }, [fullscreen]);

  // --------------------------------------------------
  // Time formatting
  // --------------------------------------------------

  const formatTime = useCallback((seconds: number) => {
    const safeSeconds = Math.max(0, Math.floor(seconds));

    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const secs = safeSeconds % 60;

    const pad = (value: number) => String(value).padStart(2, '0');

    if (hours > 0) {
      return `${hours}:${pad(minutes)}:${pad(secs)}`;
    }

    return `${minutes}:${pad(secs)}`;
  }, []);

  // --------------------------------------------------
  // Seeking
  // --------------------------------------------------

  const seekTo = useCallback(
    (seconds: number) => {
      const target = Math.max(0, Math.min(seconds, duration));

      videoRef.current?.seek(target);
      setCurrentTime(target);
      showControls();
    },
    [duration]
  );

  const skipBackward = () => {
    seekTo(currentTime - 10);
  };

  const skipForward = () => {
    seekTo(currentTime + 10);
  };

  // --------------------------------------------------
  // Controls visibility
  // --------------------------------------------------

  const clearHideTimer = useCallback(() => {
    if (hideControlsTimer.current) {
      clearTimeout(hideControlsTimer.current);
      hideControlsTimer.current = null;
    }
  }, []);

  const startHideTimer = useCallback(() => {
    clearHideTimer();

    hideControlsTimer.current = setTimeout(() => {
      setControlsVisible(false);
    }, 30000);
  }, [clearHideTimer]);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    startHideTimer();
  }, [startHideTimer]);

  const handleShowControls = () => {
    if (controlsVisible) {
      clearHideTimer();
      setControlsVisible(false);
    } else {
      showControls();
    }
  };

  useEffect(() => {
    startHideTimer();

    return () => {
      clearHideTimer();
    };
  }, [startHideTimer, clearHideTimer]);

  // --------------------------------------------------
  // Video events
  // --------------------------------------------------

  const handleVideoLoad = (data: { duration: number }) => {
    if (Number.isFinite(data.duration) && data.duration > 0) {
      setDuration(data.duration);
    }

    const savedPosition = restoreProgress();

    if (savedPosition > 0) {
      videoRef.current?.seek(savedPosition);
      setCurrentTime(savedPosition);
    }

  };

  const handleVideoProgress = (data: { currentTime: number }) => {

    if (!isSeekingRef.current) {
      setCurrentTime(data.currentTime);

      updateProgress(data.currentTime);
    }

  };

  // --------------------------------------------------
  // Slider events
  // --------------------------------------------------

  const handleSlidingStart = () => {
    isSeekingRef.current = true;
    clearHideTimer();
  };

  const handleSlidingChange = (value: number) => {
    setCurrentTime(value);
  };

  const handleSlidingComplete = (value: number) => {
    videoRef.current?.seek(value);

    setCurrentTime(value);
    isSeekingRef.current = false;

    updateProgress(value);

    void saveProgress(true);

    startHideTimer();
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <>
      <StatusBar
        hidden={fullscreen}
        barStyle="light-content"
      />

      <View
        className={`relative overflow-hidden bg-black ${fullscreen ? 'absolute inset-0 z-50' : 'w-full mt-32'}`}
        style={{
          width: videoWidth,
          height: videoHeight,
        }}
      >
        {/* Video */}
        <Video
          ref={videoRef}
          source={{
            uri: stream?.url,
          }}
          style={{
            width: '100%',
            height: '100%',
          }}
          playInBackground
          poster={{
            source: {
              uri: posterUri || '',
            },
            resizeMode: 'cover',
          }}
          resizeMode="cover"
          repeat={false}
          paused={paused}
          rate={1.0}
          debug={{
            enable: true,
            thread: true,
          }}
          onLoad={handleVideoLoad}
          onProgress={handleVideoProgress}
        />

        {/* Video touch area - does not wrap the slider */}
        <Pressable
          className="absolute inset-0"
          onPress={handleShowControls}
        />

        {/* Top controls */}
        {controlsVisible && (
          <View
            pointerEvents="box-none"
            className={`absolute top-0 z-30 flex-row items-center justify-between px-4 ${fullscreen ? 'pt-3 left-0' : 'pt-2 right-0'
              }`}
          >
            {/* Left section: Back icon and movie title */}
            {fullscreen && (
              <View className="flex-1 flex-row items-center gap-2">
                <TouchableOpacity
                  className="h-12 w-12 items-center justify-center"
                  onPress={() => navigation.goBack()}
                >
                  <Ionicons
                    name="chevron-back"
                    size={26}
                    color="#fff"
                  />
                </TouchableOpacity>

                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  className="flex-1 text-white text-xl font-monsura-black font-bold"
                >
                  {movie?.title}
                </Text>
              </View>
            )}

            {/* Right section: Player icons */}
            <View className="flex-row items-center gap-2">
              <TouchableOpacity className="h-10 w-10 items-center justify-center">
                <Text className="text-xl font-bold text-white">
                  1x
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="h-11 w-11 items-center justify-center"
                onPress={toggleFullscreen}
              >
                <Image
                  source={Rotate}
                  className="h-7 w-7"
                />
              </TouchableOpacity>

              <TouchableOpacity className="h-11 w-11 items-center justify-center">
                <MaterialCommunityIcons
                  name="cast"
                  size={24}
                  color="#fff"
                />
              </TouchableOpacity>

              <TouchableOpacity className="h-10 w-10 items-center justify-center">
                <Ionicons
                  name="logo-closed-captioning"
                  size={24}
                  color="#fff"
                />
              </TouchableOpacity>

              <TouchableOpacity
                className="h-10 w-10 items-center justify-center"
                onPress={() => setModalOpen(true)}
              >
                <Ionicons
                  name="settings-outline"
                  size={24}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>
          </View>
        )}


        {/* Center playback controls */}
        {controlsVisible && (
          <View
            pointerEvents="box-none"
            className="absolute inset-0 z-20 items-center justify-center"
          >
            <View
              pointerEvents="box-none"
              className="flex-row items-center gap-4"
            >
              {/* Previous */}
              <TouchableOpacity
                className="h-14 w-14 items-center justify-center rounded-full bg-black/60"
              >
                <Image
                  source={Previous}
                  className="h-6 w-6"
                />
              </TouchableOpacity>

              {/* Backward */}
              <TouchableOpacity
                className="h-14 w-14 items-center justify-center rounded-full bg-black/60"
                onPress={skipBackward}
              >
                <View className="relative h-8 w-8">
                  <Image
                    source={Backward}
                    className="h-8 w-8"
                    resizeMode="contain"
                  />

                  <Text className="absolute left-[9px] top-[8px] text-[10px] font-bold text-white">
                    10
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Play / Pause */}
              <TouchableOpacity
                className="h-16 w-16 items-center justify-center rounded-full bg-black/60"
                onPress={() => {
                  if (!paused) {
                    onPlaybackPause();
                  }

                  setPaused(prev => !prev);
                }}
              >
                <Ionicons
                  name={paused ? 'play' : 'pause'}
                  size={32}
                  color="#fff"
                />
              </TouchableOpacity>

              {/* Forward */}
              <TouchableOpacity
                className="h-14 w-14 items-center justify-center rounded-full bg-black/60"
                onPress={skipForward}
              >
                <View className="relative h-8 w-8">
                  <Image
                    source={Forward}
                    className="h-8 w-8"
                    resizeMode="contain"
                  />

                  <Text className="absolute right-[9px] top-[8px] text-[10px] font-bold text-white">
                    10
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Next */}
              <TouchableOpacity
                className="h-14 w-14 items-center justify-center rounded-full bg-black/60"
              >
                <Image
                  source={Next}
                  className="h-6 w-6"
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Progress slider - independent touch area */}
        {controlsVisible && (
          <View
            pointerEvents="box-none"
            className={`absolute bottom-0 left-0 right-0 z-50 bg-black/40 ${fullscreen
              ? 'px-6 pb-5 pt-3'
              : 'px-2 pb-1 pt-2'
              }`}
            style={{
              elevation: 20,
            }}
          >
            <Slider
              style={{
                width: '100%',
                height: 40,
              }}
              minimumValue={0}
              maximumValue={Math.max(duration, 1)}
              value={Math.min(currentTime, duration)}
              tapToSeek
              minimumTrackTintColor="#E50914"
              maximumTrackTintColor="#FFFFFF"
              thumbTintColor="#E50914"
              onSlidingStart={handleSlidingStart}
              onValueChange={handleSlidingChange}
              onSlidingComplete={handleSlidingComplete}
            />

            {/* Time indicators */}
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-white">
                {formatTime(currentTime)}
              </Text>

              <Text className="text-sm text-white">
                -{formatTime(Math.max(0, duration - currentTime))}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Settings modal */}
      <SettingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Welcome!"
      />
    </>
  );
}
