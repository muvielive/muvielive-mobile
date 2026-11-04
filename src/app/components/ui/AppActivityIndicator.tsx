import React from 'react';
import {
  ActivityIndicator as RNActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  View,
  type ActivityIndicatorProps as RNActivityIndicatorProps,
  type ViewStyle,
} from 'react-native';

interface AppActivityIndicatorProps {
  visible?: boolean;
  size?: RNActivityIndicatorProps['size'];
  color?: string;
  message?: string;
  overlay?: boolean;
  fullScreen?: boolean;
  style?: ViewStyle;
}

export default function AppActivityIndicator({
  visible = true,
  size = 'large',
  color = '#DD171E',
  message = '',
  overlay = false,
  fullScreen = false,
  style,
}: AppActivityIndicatorProps) {
  if (!visible) return null;

  const indicator = (
    <View
      style={[
        styles.container,
        overlay && styles.overlay,
        fullScreen && styles.fullScreen,
        style,
      ]}
    >
      <RNActivityIndicator size={size} color={color} />

      {message ? (
        <Text style={styles.message}>{message}</Text>
      ) : null}
    </View>
  );

  if (!fullScreen) {
    return indicator;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      {indicator}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 10,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  fullScreen: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  message: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});