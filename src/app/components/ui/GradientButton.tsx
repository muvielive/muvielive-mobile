import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

type ButtonSize = 'sm' | 'md' | 'lg';

interface GradButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: ButtonSize;
  colors?: string[];
  textColor?: string;
  className?: string;
  textClassName?: string;
  height?: number;
  style?: ViewStyle;
  textStyle?: TextStyle;
  loadingText?: string;
  loaderColor?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  testID?: string;
}

const SIZE_STYLES: Record<
  ButtonSize,
  { height: number; textClass: string }
> = {
  sm: {
    height: 40,
    textClass: 'text-sm',
  },
  md: {
    height: 48,
    textClass: 'text-base',
  },
  lg: {
    height: 56,
    textClass: 'text-lg',
  },
};

const DEFAULT_COLORS = ['#DD171E', '#FF323E'];

const GradientButton: React.FC<GradButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  fullWidth = true,
  size = 'md',
  colors = DEFAULT_COLORS,
  textColor = '#FFFFFF',
  className = '',
  textClassName = '',
  height,
  style,
  textStyle,
  loadingText,
  loaderColor = '#FFFFFF',
  icon,
  iconPosition = 'left',
  start = { x: 0, y: 0 },
  end = { x: 1, y: 0 },
  testID,
}) => {
  const sizeConfig = SIZE_STYLES[size];
  const isDisabled = disabled || loading;

  const buttonHeight = height ?? sizeConfig.height;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      className={`${fullWidth ? 'w-full' : 'self-start'} ${className}`}
      style={[
        {
          height: buttonHeight,
          overflow: 'hidden',
          opacity: isDisabled ? 0.65 : 1,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={colors}
        start={start}
        end={end}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View className="flex-row items-center justify-center">
          {loading ? (
            <>
              <ActivityIndicator
                size="small"
                color={loaderColor}
              />
              {loadingText ? (
                <Text
                  className={`ml-2 font-semibold ${sizeConfig.textClass} ${textClassName}`}
                  style={[{ color: textColor }, textStyle]}
                >
                  {loadingText}
                </Text>
              ) : null}
            </>
          ) : (
            <>
              {icon && iconPosition === 'left' ? (
                <View className="mr-2">{icon}</View>
              ) : null}

              <Text
                className={`font-semibold ${sizeConfig.textClass} ${textClassName}`}
                style={[{ color: textColor }, textStyle]}
                numberOfLines={1}
              >
                {title}
              </Text>

              {icon && iconPosition === 'right' ? (
                <View className="ml-2">{icon}</View>
              ) : null}
            </>
          )}
        </View>
      </LinearGradient>
    </Pressable>
  );
};

export default GradientButton;
