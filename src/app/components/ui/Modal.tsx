import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Animated,
  Dimensions,
  Modal as RNModal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
  StatusBar,
} from 'react-native';
import { Overlay } from 'react-native-share';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export interface ModalRef {
  open: () => void;
  close: () => void;
}

type ModalPosition = "top" | "center" | "bottom";

interface ModalProps {
  visible: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  position?: ModalPosition;
  height?: number | `${number}%`;
  backgroundColor?: string;
  backdropOpacity?: number;
  showCloseButton?: boolean;
  showHandle?: boolean;
  dismissOnBackdropPress?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  spaceUp?: number;
  spaceDown?: number;
}

const positionJustifyContent: Record<
  ModalPosition,
  NonNullable<ViewStyle['justifyContent']>
> = {
  top: 'flex-start',
  center: 'center',
  bottom: 'flex-end',
};

const Modal = React.forwardRef<ModalRef, ModalProps>(
  (
    {
      visible,
      onClose,
      children,
      title,
      subtitle,
      position: modalPosition = 'top',
      height = '40%',
      backgroundColor = '#FFFFFF',
      backdropOpacity = 0.8,
      showCloseButton = true,
      showHandle = false,
      dismissOnBackdropPress = true,
      contentStyle,
      spaceUp = 0,
      spaceDown = 0
    },
    ref,
  ) => {
    const [mounted, setMounted] = useState(visible);

    const translateY = useRef(
      new Animated.Value(SCREEN_HEIGHT),
    ).current;

    const backdrop = useRef(new Animated.Value(0)).current;
    const normalizedBackdropOpacity = Number.isFinite(backdropOpacity)
      ? Math.min(1, Math.max(0, backdropOpacity))
      : 1;
    const previousBackdropOpacity = useRef(normalizedBackdropOpacity);

    const sheetHeight =
      typeof height === 'number'
        ? Math.min(height, SCREEN_HEIGHT)
        : (SCREEN_HEIGHT * parseFloat(height)) / 100;

    const animateOpen = useCallback(() => {
      setMounted(true);

      translateY.setValue(SCREEN_HEIGHT);
      backdrop.setValue(0);

      requestAnimationFrame(() => {
        Animated.parallel([
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 28,
            stiffness: 240,
            mass: 0.8,
          }),
          Animated.timing(backdrop, {
            toValue: normalizedBackdropOpacity,
            duration: 220,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, [backdrop, normalizedBackdropOpacity, translateY]);

    const animateClose = useCallback(
      (notify = true) => {
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: SCREEN_HEIGHT,
            duration: 240,
            useNativeDriver: true,
          }),
          Animated.timing(backdrop, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start(({ finished }) => {
          if (finished) {
            setMounted(false);

            if (notify) {
              onClose?.();
            }
          }
        });
      },
      [backdrop, onClose, translateY],
    );

    useEffect(() => {
      if (visible) {
        animateOpen();
      } else if (mounted) {
        animateClose(false);
      }
    }, [visible]); // Visibility controls opening and closing.

    useEffect(() => {
      if (previousBackdropOpacity.current === normalizedBackdropOpacity) {
        return;
      }

      previousBackdropOpacity.current = normalizedBackdropOpacity;

      if (!visible || !mounted) {
        return;
      }

      const animation = Animated.timing(backdrop, {
        toValue: normalizedBackdropOpacity,
        duration: 220,
        useNativeDriver: true,
      });

      animation.start();
      return () => animation.stop();
    }, [backdrop, mounted, normalizedBackdropOpacity, visible]);

    React.useImperativeHandle(ref, () => ({
      open: animateOpen,
      close: () => animateClose(true),
    }), [animateOpen, animateClose]);

    const panResponder = useRef(
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          gesture.dy > 8 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx),

        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            translateY.setValue(gesture.dy);
          }
        },

        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 120 || gesture.vy > 1.2) {
            animateClose(true);
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              damping: 25,
              stiffness: 220,
            }).start();
          }
        },

        onPanResponderTerminate: () => {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        },
      }),
    ).current;

    return (
      <RNModal
        visible={mounted}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => animateClose(true)}
      >
        <View
          style={[
            styles.overlay,
            { justifyContent: positionJustifyContent[modalPosition] },
            { paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + spaceUp : 0 },
            { paddingBottom: spaceDown ? spaceDown : 0 },
          ]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              styles.backdrop,
              { opacity: backdrop },
            ]}
          />

          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (dismissOnBackdropPress) {
                animateClose(true);
              }
            }}
          />

          <Animated.View
            style={[
              styles.sheet,
              {
                height: sheetHeight,
                backgroundColor,
                transform: [{ translateY }],
              },
            ]}
          >
            <View {...panResponder.panHandlers}>
              {showHandle && (
                <View style={styles.handleContainer}>
                  <View style={styles.handle} />
                </View>
              )}

              {(title || showCloseButton) && (
                <View style={styles.header}>
                  <View className="">
                    <Text className="text-2xl text-white font-bold">
                      {title ?? ''}
                    </Text>
                    {subtitle &&
                      <Text className="text-md text-white/50 font-semibold">
                        {subtitle}
                      </Text>
                    }
                  </View>

                  {showCloseButton && (
                    <Pressable
                      onPress={() => animateClose(true)}
                      hitSlop={12}
                      accessibilityRole="button"
                      accessibilityLabel="Close bottom sheet"
                      style={styles.closeButton}
                    >
                      <Text style={styles.closeText}>×</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </View>

            <View style={[styles.content, contentStyle]}>
              {children}
            </View>
          </Animated.View>
        </View>
      </RNModal>
    );
  },
);

Modal.displayName = 'Modal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  backdrop: {
    backgroundColor: '#000000',
  },
  sheet: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 0
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  closeButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 28,
    lineHeight: 30,
    color: '#64748B',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
});

export default Modal;