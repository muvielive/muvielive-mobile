import Ionicons from 'react-native-vector-icons/Ionicons';
import React, {
  useCallback,
  useEffect,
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
  type StyleProp,
  type ViewStyle,
} from 'react-native';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export interface BottomSheetModalRef {
  open: () => void;
  close: () => void;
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
}

const BottomSheetModal = React.forwardRef<BottomSheetModalRef, BottomSheetModalProps>(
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
      handleClass= 'items-center mt-2',
      dismissOnBackdropPress = true,
      contentClass,
      spaceDown = 0,
      headerClass = '',
      topRadius = 12,
    },
    ref,
  ) => {
    const [mounted, setMounted] = useState(visible);

    const translateY = useRef(
      new Animated.Value(SCREEN_HEIGHT),
    ).current;

    const backdrop = useRef(new Animated.Value(0)).current;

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
            toValue: backdropOpacity,
            duration: 220,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, [backdrop, backdropOpacity, translateY]);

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
      <Modal
        visible={mounted}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => animateClose(true)}
      >
        <View style={[
          styles.overlay,
          { paddingBottom: spaceDown },
        ]} >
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
                borderBottomLeftRadius: spaceDown !== 0 ? 12 : 0,
                borderBottomRightRadius: spaceDown !== 0 ? 12 : 0,
                borderTopLeftRadius: topRadius,
                borderTopRightRadius: topRadius,
              },
            ]}
          >
            <View {...panResponder.panHandlers} className={headerClass}>
              {showHandle && (
                <View className={handleClass}>
                  <View style={styles.handle} />
                </View>
              )}

              {(title || showCloseButton) && (
                <View className="flex-row items-center justify-between mt-2 ml-4">
                  <View className="">
                    <Text className="text-xl text-white font-bold">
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
                      className="items-center justify-center mx-4"
                    >
                      <Ionicons name="close" size={24} color="#fff" />
                    </Pressable>
                  )}
                </View>
              )}
            </View>

            <View className={`flex-1 pb-4 ${contentClass}`}>
              {children}
            </View>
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
  sheet: {
    width: '100%',
    // borderTopLeftRadius: 24,
    // borderTopRightRadius: 24,
    overflow: 'hidden',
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
    paddingVertical: 12,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
});

export default BottomSheetModal;