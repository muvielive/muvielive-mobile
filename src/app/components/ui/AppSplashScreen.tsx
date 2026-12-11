
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  View,
} from 'react-native';

interface AppSplashScreenProps {
  visible: boolean;
  onLayout?: () => void;
}

export function AppSplashScreen({
  visible,
  onLayout,
}: AppSplashScreenProps) {
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.92)).current;

  const [mounted, setMounted] = useState(true);

  const fadeAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const pulseAnimation = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    fadeAnimation.current?.stop();
    pulseAnimation.current?.stop();

    if (visible) {
      setMounted(true);
      opacity.setValue(1);
      scale.setValue(0.92);

      // Initial logo entrance
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 45,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) return;

        // Gentle continuous pulse
        pulseAnimation.current = Animated.loop(
          Animated.sequence([
            Animated.timing(scale, {
              toValue: 1.045,
              duration: 900,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 1,
              duration: 900,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        );

        pulseAnimation.current.start();
      });

      return;
    }

    // Stop logo animation before fading out
    pulseAnimation.current?.stop();

    fadeAnimation.current = Animated.timing(opacity, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    });

    fadeAnimation.current.start(({ finished }) => {
      if (finished) {
        setMounted(false);
      }
    });

    return () => {
      fadeAnimation.current?.stop();
      pulseAnimation.current?.stop();
    };
  }, [visible, opacity, scale]);

  if (!mounted) return null;

  return (
    <Animated.View
      onLayout={onLayout}
      pointerEvents="auto"
      className="absolute inset-0 z-50 flex-1 items-center justify-center bg-[#080808]"
      style={{ opacity }}
    >
      <View className="items-center justify-center">

        <Animated.Image
          source={require('../../../../assets/logos/red-white-icon.png')}
          resizeMode="contain"
          className="h-24 w-56"
          style={{
            transform: [{ scale }],
          }}
        />

        <ActivityIndicator
          size="small"
          color="#EF233C"
          className="mt-10"
        />

      </View>
    </Animated.View>
  );
}
