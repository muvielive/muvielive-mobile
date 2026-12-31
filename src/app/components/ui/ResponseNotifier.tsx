import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import GradientButton from './GradientButton';

export type ResponseType = 'success' | 'error' | 'warning' | 'info';

interface ResponseNotifierProps {
  visible: boolean;
  type?: ResponseType;
  title?: string;
  message: string;
  buttonText?: string;
  buttonText2?: string;
  onClose: () => void;
  onButtonPress?: () => void;
  onNavigate?: () => void;
}

const CONFIG = {
  success: {
    icon: 'checkmark-circle' as const,
    color: '#0a7b33',
    background: '#BBF7D0',
    title: 'Success',
  },
  error: {
    icon: 'close-circle' as const,
    color: '#DD171E',
    background: '#FEE2E2',
    title: 'Something went wrong',
  },
  warning: {
    icon: 'warning-outline' as const,
    color: '#D97706',
    background: '#FEF3C7',
    title: 'Warning',
  },
  info: {
    icon: 'information-circle' as const,
    color: '#2563EB',
    background: '#DBEAFE',
    title: 'Information',
  },
};

export function ResponseNotifier({
  visible,
  type = 'info',
  title,
  message,
  buttonText = 'Okay',
  buttonText2 = 'Cancel',
  onClose,
  onButtonPress,
  onNavigate
}: ResponseNotifierProps) {
  const translateY = useRef(new Animated.Value(300)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const config = CONFIG[type];

  useEffect(() => {
    if (visible) {
      translateY.setValue(300);
      opacity.setValue(0);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 22,
          stiffness: 180,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      translateY.setValue(300);
      opacity.setValue(0);
    }
  }, [visible, translateY, opacity]);

  const handleButtonPress = () => {
    if (onButtonPress) {
      onButtonPress();
    } else {
      onClose();
    }
  };

  const handleButtonPress2 = () => {
    if (onNavigate) {
      onNavigate();
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <Animated.View
          style={[
            styles.modal,
            {
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: config.background }
            ]}
          >
            <Ionicons
              name={config.icon}
              size={42}
              color={config.color}
            />
          </View>

          <Text style={styles.title}>
            {title ?? config.title}
          </Text>

          <Text style={styles.message}>{message}</Text>
          <View className="flex-row w-full justify-center gap-2">
            
              <View className={`${onNavigate ? 'w-1/2' : 'w-full'} flex self-center items-center justify-center`}>
                <GradientButton
                  title={buttonText}
                  onPress={handleButtonPress}
                  iconPosition="right"
                  className="w-full rounded-lg"
                  textClassName="text-xl"
                  size="md"
                />
              </View>
            
            {onNavigate && (
              <Pressable
                onPress={handleButtonPress2}
                style={[
                  styles.button,
                  { backgroundColor: "#dedada" },
                ]}
                className="w-1/2"
              >
                <Text style={styles.buttonText2}>{buttonText2}</Text>
              </Pressable>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

export default ResponseNotifier;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#282626',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 36,
    alignItems: 'center',
  },
  iconContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 21,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    lineHeight: 23,
    color: '#dde1e8',
    textAlign: 'center',
    marginBottom: 26,
  },
  button: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonText2: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF323E',
  },
});