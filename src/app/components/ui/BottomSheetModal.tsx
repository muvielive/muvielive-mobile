
import Ionicons from 'react-native-vector-icons/Ionicons';
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const MAX_SHEET_HEIGHT = SCREEN_HEIGHT * 0.92;

export interface BottomSheetModalRef {
  open: () => void;
  close: () => void;
  getCurrentHeight: () => number;
}

interface BottomSheetModalProps {
  visible: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  height?: number | `${number}%`;
  backgroundColor?: string;
  backdropOpacity?: number;
  showCloseButton?: boolean;
  showHandle?: boolean;
  handleClass?: string;
  dismissOnBackdropPress?: boolean;
  contentClass?: string;
  spaceDown?: number;
  headerClass?: string;
  topRadius?: number;
  bodyClose?: boolean;
  onHeightChange?: (height: number) => void;
}

const BottomSheetModal = React.forwardRef<
  BottomSheetModalRef,
  BottomSheetModalProps
>(
  (
    {
      visible,
      onClose,
      children,
      title,
      subtitle,
      height = '60%',
      backgroundColor = '#282626',
      backdropOpacity = 0.5,
      showCloseButton = true,
      showHandle = true,
      handleClass = 'items-center mt-2',
      dismissOnBackdropPress = true,
      contentClass = '',
      spaceDown = 0,
      headerClass = '',
      topRadius = 12,
      bodyClose = true,
      onHeightChange
    },
    ref,
  ) => {
    const [mounted, setMounted] = useState(visible);

    // Calculate initial sheet height.
    const getSheetHeight = useCallback(
      (value: number | `${number}%`) => {
        const calculated =
          typeof value === 'number'
            ? value
            : (SCREEN_HEIGHT * parseFloat(value)) / 100;

        return Math.max(
          1,
          Math.min(calculated, MAX_SHEET_HEIGHT),
        );
      },
      [],
    );

    const initialHeight = getSheetHeight(height);

    // Keep height values outside React state for smooth dragging.
    const initialHeightRef = useRef(initialHeight);
    const currentHeightRef = useRef(initialHeight);
    const gestureStartHeightRef = useRef(initialHeight);

    const dragOffsetRef = useRef(0);

    // Animation values are deliberately separated.
    // translateY uses the native driver.
    const translateY = useRef(
      new Animated.Value(SCREEN_HEIGHT),
    ).current;

    // Height uses the JS driver only.
    const sheetHeight = useRef(
      new Animated.Value(initialHeight),
    ).current;

    // Backdrop uses the native driver.
    const backdrop = useRef(
      new Animated.Value(0),
    ).current;

    // Keep initial height synchronized with the prop.
    useEffect(() => {
      initialHeightRef.current = initialHeight;

      if (
        Math.abs(
          currentHeightRef.current -
          gestureStartHeightRef.current,
        ) < 1
      ) {
        currentHeightRef.current = initialHeight;
        gestureStartHeightRef.current = initialHeight;

        sheetHeight.setValue(initialHeight);
      }
    }, [initialHeight, sheetHeight]);

    // Open animation.
    const animateOpen = useCallback(() => {
      setMounted(true);

      const startHeight = initialHeightRef.current;

      currentHeightRef.current = startHeight;
      gestureStartHeightRef.current = startHeight;

      sheetHeight.setValue(startHeight);
      translateY.setValue(SCREEN_HEIGHT);
      backdrop.setValue(0);

      onHeightChange?.(startHeight);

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
            toValue: backdropOpacity,
            duration: 220,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, [
      sheetHeight,
      translateY,
      backdrop,
      backdropOpacity,
    ]);

    // Close animation.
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
          if (!finished) return;

          setMounted(false);

          if (notify) {
            onClose?.();
          }
        });
      },
      [translateY, backdrop, onClose],
    );

    // Refs allow PanResponder to access current callbacks.
    const closeRef = useRef(animateClose);
    closeRef.current = animateClose;

    // Synchronize visibility.
    useEffect(() => {
      if (visible) {
        animateOpen();
      } else if (mounted) {
        animateClose(false);
      }
    }, [visible, animateOpen, animateClose]);

    // Expose imperative methods.
    useImperativeHandle(
      ref,
      () => ({
        open: animateOpen,
        close: () => animateClose(true),
        getCurrentHeight: () => currentHeightRef.current,
      }),
      [animateOpen, animateClose],
    );

    // Animate to a specific height.
    // const snapToHeight = useCallback(
    //   (targetHeight: number) => {
    //     currentHeightRef.current = targetHeight;

    //     Animated.spring(sheetHeight, {
    //       toValue: targetHeight,
    //       useNativeDriver: false,
    //       damping: 25,
    //       stiffness: 220,
    //       mass: 0.8,
    //     }).start();
    //   },
    //   [sheetHeight],
    // );

    const snapToHeight = useCallback(
      (targetHeight: number) => {
        currentHeightRef.current = targetHeight;
        onHeightChange?.(targetHeight);

        Animated.spring(sheetHeight, {
          toValue: targetHeight,
          useNativeDriver: false,
          damping: 25,
          stiffness: 220,
          mass: 0.8,
        }).start();
      },
      [sheetHeight, onHeightChange],
    );

    // Gesture handling is restricted to the handle.
    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,

        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dy) > 5 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx),

        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          Math.abs(gesture.dy) > 5 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx),

        onPanResponderTerminationRequest: () => false,

        onPanResponderGrant: () => {
          gestureStartHeightRef.current =
            currentHeightRef.current;

          dragOffsetRef.current = 0;
        },

        onPanResponderMove: (_, gesture) => {
          const startHeight = gestureStartHeightRef.current;
          const minHeight = initialHeightRef.current;

          const nextHeight = Math.min(
            MAX_SHEET_HEIGHT,
            Math.max(minHeight, startHeight - gesture.dy),
          );

          currentHeightRef.current = nextHeight;

          onHeightChange?.(nextHeight);

          // Update height with JS driver.
          sheetHeight.setValue(nextHeight);

          if (gesture.dy > 0) {
            const remainingDrag =
              gesture.dy - (startHeight - minHeight);

            // Only translate the sheet after it reaches
            // its original height.
            dragOffsetRef.current = Math.max(
              0,
              remainingDrag,
            );

            translateY.setValue(dragOffsetRef.current);
          } else {
            dragOffsetRef.current = 0;
            translateY.setValue(0);
          }
        },

        onPanResponderRelease: (_, gesture) => {
          const minHeight = initialHeightRef.current;
          const maxHeight = MAX_SHEET_HEIGHT;

          const remainingDrag = dragOffsetRef.current;

          // Dismiss only after dragging beyond the
          // original height or swiping down quickly.
          if (
            remainingDrag > 120 ||
            (remainingDrag > 0 && gesture.vy > 1.2) ||
            (
              gestureStartHeightRef.current <= minHeight + 5 &&
              gesture.dy > 120
            )
          ) {
            closeRef.current(true);
            return;
          }

          const currentHeight = currentHeightRef.current;

          const midpoint = (minHeight + maxHeight) / 2;

          let targetHeight = minHeight;

          if (
            gesture.vy < -0.5 ||
            (
              gesture.vy >= -0.5 &&
              currentHeight > midpoint
            )
          ) {
            targetHeight = maxHeight;
          }

          // A downward drag from expanded state collapses.
          if (gesture.dy > 0) {
            targetHeight = minHeight;
          }

          snapToHeight(targetHeight);

          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 25,
            stiffness: 220,
          }).start();
        },

        onPanResponderTerminate: () => {
          dragOffsetRef.current = 0;

          translateY.setValue(0);

          snapToHeight(initialHeightRef.current);
        },
      }),
    ).current;

    return (
      <Modal
        visible={mounted}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => animateClose(true)}
      >
        <View
          style={[
            styles.overlay,
            { paddingBottom: spaceDown },
          ]}
          {...panResponder.panHandlers}
        >
          {/* Backdrop */}
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              styles.backdrop,
              { opacity: backdrop },
            ]}
          />
          {bodyClose &&
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => {
                if (dismissOnBackdropPress) {
                  animateClose(true);
                }
              }}
            />
          }

          {/* Outer animated container:
              Native driver ONLY handles translateY. */}
          <Animated.View
            style={[
              styles.sheetWrapper,
              {
                transform: [{ translateY }],
              },
            ]}
          >
            {/* Inner animated container:
                JS driver ONLY handles height. */}
            <Animated.View
              style={[
                styles.sheet,
                {
                  height: sheetHeight,
                  backgroundColor,
                  borderBottomLeftRadius:
                    spaceDown !== 0 ? 12 : 0,
                  borderBottomRightRadius:
                    spaceDown !== 0 ? 12 : 0,
                  borderTopLeftRadius: topRadius,
                  borderTopRightRadius: topRadius,
                },
              ]}
            >
              <View
                className={`w-full ${headerClass}`}
              >

                {showHandle && (
                  <View className={handleClass}>
                    <View style={styles.handle} />
                  </View>
                )}

                {(title || showCloseButton) && (
                  <View className="flex-row items-center justify-between mt-2 ml-4">
                    <View className="flex-1">
                      <Text className="text-xl text-white font-bold">
                        {title ?? ''}
                      </Text>

                      {subtitle && (
                        <Text className="text-md text-white/50 font-semibold">
                          {subtitle}
                        </Text>
                      )}
                    </View>

                    {showCloseButton && (
                      <Pressable
                        onPress={() => animateClose(true)}
                        hitSlop={12}
                        accessibilityRole="button"
                        accessibilityLabel="Close bottom sheet"
                        className="items-center justify-center mx-4"
                      >
                        <Ionicons
                          name="close"
                          size={24}
                          color="#fff"
                        />
                      </Pressable>
                    )}
                  </View>
                )}
              </View>

              {/* Content */}
              <View className={`flex-1 pb-4 ${contentClass}`}>
                {children}
              </View>
            </Animated.View>
          </Animated.View>
        </View>
      </Modal>
    );
  },
);

BottomSheetModal.displayName = 'BottomSheetModal';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },

  backdrop: {
    backgroundColor: '#000000',
  },

  sheetWrapper: {
    width: '100%',
  },

  sheet: {
    width: '100%',
    overflow: 'hidden',
  },

  handle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
});

export default BottomSheetModal;
