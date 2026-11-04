import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  Image,
  StatusBar,
  Pressable,
} from 'react-native';

import Video, { type VideoRef } from 'react-native-video';
import Slider from '@react-native-community/slider';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from "@react-native-vector-icons/material-design-icons";
import Orientation from 'react-native-orientation-locker';

import Rotate from "../../../../../assets/icons/rotate.png";
import Backward from "../../../../../assets/icons/backward.png";
import Forward from "../../../../../assets/icons/forward.png";
import Previous from "../../../../../assets/icons/previous.png";
import Next from "../../../../../assets/icons/next.png";
import { SettingModal } from './SettingModal';
import { useStream } from '../hooks';
import type { Movie } from '../api/movie.types';
import { getMediaUrl } from '../../../lib/utils';
import { useFocusEffect } from '@react-navigation/native';

interface Props {
  movie: Movie | undefined
}

export function StreamPlayer({ movie }: Props) {
  const { width, height } = useWindowDimensions();
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [resolution, setResolution] = useState("480p");
  const runtime = movie?.details?.runtime_minutes;

  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    data: stream,
    isLoading,
    isError,
  } = useStream(movie?.id, resolution);

  const videoWidth = fullscreen ? width : width;
  const videoHeight = videoWidth;
  //  const videoHeight = videoWidth * (13 / 16);

  useEffect(() => {
    Orientation.lockToPortrait();

    return () => {
      Orientation.lockToPortrait();
    };
  }, []);

  const toggleFullscreen = () => {
    if (fullscreen) {
      Orientation.lockToPortrait();
      setFullscreen(false);
    } else {
      Orientation.lockToLandscape();
      setFullscreen(true);
    }

    showControls();
  };

  // useFocusEffect(
  //   useCallback(() => {
  //     Orientation.lockToLandscape();

  //     return () => {
  //       Orientation.lockToPortrait();
  //     };
  //   }, [])
  // );

  const videoRef = useRef<VideoRef>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState((runtime ?? 0) * 60);
  const [isSeeking, setIsSeeking] = useState(false);

  const formatTime = (seconds: number) => {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const secs = safeSeconds % 60;

    const pad = (value: number) => String(value).padStart(2, '0');

    if (hours > 0) {
      return `${hours}:${pad(minutes)}:${pad(secs)}`;
    }

    return `${minutes}:${pad(secs)}`;
  };

  const seekTo = (seconds: number) => {
    const target = Math.max(0, Math.min(seconds, duration));

    videoRef.current?.seek(target);
    setCurrentTime(target);
  };

  const skipBackward = () => seekTo(currentTime - 10);
  const skipForward = () => seekTo(currentTime + 10);

  const startHideTimer = () => {
    if (hideControlsTimer.current) {
      clearTimeout(hideControlsTimer.current);
    }

    hideControlsTimer.current = setTimeout(() => {
      setControlsVisible(false);
    }, 30000);
  };

  const showControls = () => {
    setControlsVisible(true);
    startHideTimer();
  };

  // Start timer when player mounts
  useEffect(() => {
    startHideTimer();

    return () => {
      if (hideControlsTimer.current) {
        clearTimeout(hideControlsTimer.current);
      }
    };
  }, []);

  const handleShowControls = () => {
    if(controlsVisible){
      setControlsVisible(false);
    }else{
      setControlsVisible(true);
    }
  }

  const posterUri = getMediaUrl(movie?.id, "poster") ||
    getMediaUrl(movie?.id, "thumbnail");

  return (
    <>
      <StatusBar
        hidden={fullscreen}
        barStyle="light-content"
      />
      <Pressable
        className={
          fullscreen
            ? "absolute inset-0 z-50 bg-black"
            : "w-full bg-black"
        }
        onPress={handleShowControls}
      >
        <View
          style={{
            width: fullscreen ? width : videoWidth,
            height: fullscreen ? height : videoHeight,
          }}
          className={`relative overflow-hidden bg-black ${fullscreen ? 'top-0' : 'top-1/3'}`}
        >

          {controlsVisible && (
            <View
              className={
                fullscreen
                  ? "absolute right-0 top-0 z-50 flex-row items-center gap-2 px-4 pt-3"
                  : "flex-row items-center justify-end gap-2 px-4 mb-2"
              }
            >
              <TouchableOpacity className="h-10 w-10 items-center justify-center">
                <Text className="text-xl font-bold text-white">1x</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="h-11 w-11 items-center justify-center"
                onPress={toggleFullscreen}
              >
                <Image source={Rotate} className="h-7 w-7" />
              </TouchableOpacity>

              <TouchableOpacity
                className="h-11 w-11 items-center justify-center"
              >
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
              <SettingModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Welcome!"
              />
            </View>
          )}
          <Video
            ref={videoRef}
            source={{
              uri: stream?.url,
              // startPosition: 5000 
            }}
            style={{
              width: '100%',
              height: '100%',
            }}
            // controls={true}
            playInBackground={true}
            poster={{
              source: {uri: posterUri ? posterUri : ''},
              resizeMode: 'cover'
            }}
            // controlsStyles={{
            //   hidePosition: false,
            //   hidePlayPause: false,
            //   hideForward: false,
            //   hideRewind: false,
            //   hideNext: false,
            //   hidePrevious: false,
            //   hideFullscreen: true,
            //   hideSeekBar: false,
            //   hideDuration: false,
            //   hideNavigationBarOnFullScreenMode: true,
            //   hideNotificationBarOnFullScreenMode: true,
            //   hideSettingButton: true,
            //   seekIncrementMS: 10000,
            //   liveLabel: "LIVE",
            //   hideLiveBadge: true
            // }}
            resizeMode="cover"
            repeat={false}
            paused={paused}
            // contentStartTime={5000}
            debug={{
              enable: true,
              thread: true,
            }}
            rate={1.0}
            // selectedVideoTrack={{
            //   type: "resolution",
            //   value: 480
            // }}
            onLoad={(data) => {
              if (Number.isFinite(data.duration) && data.duration > 0) {
                setDuration(data.duration);
              }
            }}
            onProgress={(data) => {
              if (!isSeeking) {
                setCurrentTime(data.currentTime);
              }
            }}
          />
          {controlsVisible && (
            <View className="absolute inset-0 items-center justify-center">
              <View className="flex-row items-center gap-4">

                <TouchableOpacity
                  className="relative h-14 w-14 items-center justify-center rounded-full bg-black/60"
                >
                  <Image
                    source={Previous}
                    className="h-6 w-6"
                  />

                </TouchableOpacity>

                <TouchableOpacity
                  className="relative h-14 w-14 items-center justify-center rounded-full bg-black/60"
                  onPress={skipBackward}
                >
                  <View className="relative h-8 w-8">
                    <Image source={Backward} className="h-8 w-8" resizeMode="contain" />
                    <Text className="absolute left-[9px] top-[8px] text-[10px] font-bold text-white">
                      10
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  className="h-16 w-16 items-center justify-center rounded-full bg-black/60"
                  onPress={() => setPaused(prev => !prev)}
                >
                  <Ionicons
                    name={paused ? 'play' : 'pause'}
                    size={32}
                    color="#fff"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  className="relative h-14 w-14 items-center justify-center rounded-full bg-black/60"
                  onPress={skipForward}
                >
                  <View className="relative h-8 w-8">
                    <Image source={Forward} className="h-8 w-8" resizeMode="contain" />
                    <Text className="absolute right-[9px] top-[8px] text-[10px] font-bold text-white">
                      10
                    </Text>
                  </View>
                </TouchableOpacity>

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
          {controlsVisible && (
            <View
              className={`absolute bottom-0 left-0 right-0 bg-black/30 ${fullscreen ? "px-6 pb-5 pt-3" : "px-2 pb-1 pt-2"}`}
              pointerEvents="box-none"
              style={{
                zIndex: 100,
                elevation: 100,
              }}
            >
              <Slider
                style={{ width: '100%', height: 40 }}
                minimumValue={0}
                maximumValue={Math.max(duration, 1)}
                value={Math.min(currentTime, duration || 0)}
                tapToSeek
                minimumTrackTintColor="#E50914"
                maximumTrackTintColor="#fff"
                thumbTintColor="#E50914"
                onSlidingStart={() => {
                  setIsSeeking(true);
                }}
                onValueChange={(value) => {
                  setCurrentTime(value);
                }}
                onSlidingComplete={(value) => {
                  videoRef.current?.seek(value);
                  setCurrentTime(value);
                  setIsSeeking(false);
                }}
              />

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
      </Pressable>
    </>
  );
}