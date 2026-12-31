import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type ViewStyle,
  type TextStyle,
  ImageResolvedAssetSource,
  Image,
  ImageSource,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';

type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
type btnPosition = "start" | "center" | "end";

interface GradButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  btnPosition?: btnPosition;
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
  icon?: string;
  image?: ImageSource;
  iconPosition?: 'left' | 'right';
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  testID?: string;
}

const SIZE_STYLES: Record<
  ButtonSize,
  { height: number; textClass: string }
> = {
  xs: {
    height: 28,
    textClass: 'text-xs',
  },
  sm: {
    height: 38,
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

const DEFAULT_COLORS = ['#FF323E', '#DD171E'];

const GradientButton: React.FC<GradButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  fullWidth = true,
  btnPosition = "center",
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
  image,
  start = { x: 0.5, y: 0 },
  end = { x: 0.5, y: 1 },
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
      className={`${fullWidth ? 'w-full' : 'self-' + btnPosition} ${className}`}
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
        locations={[0.5, 1]}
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
                 <Ionicons
                          name={icon as any}
                          size={24}
                          color={loaderColor}
                        />
              ) : null}
              {image && iconPosition === 'left' ? (
                <View className="mr-4">
                  <Image
                    source={image}
                    className="h-5 w-5"
                    resizeMode="contain"
                  />
                </View>
              ) : null}

              <Text
                className={`${textClassName ? textClassName : sizeConfig.textClass}`}
                style={[{ color: textColor }, textStyle]}
                numberOfLines={1}
              >
                {title}
              </Text>

              {icon && iconPosition === 'right' ? (
                <View className="ml-4">{icon}</View>
              ) : null}
              {image && iconPosition === 'right' ? (
                <View className="ml-4">
                  <Image
                    source={image}
                    className="h-6 w-6"
                    resizeMode="contain"
                  />
                </View>
              ) : null}
            </>
          )}
        </View>
      </LinearGradient>
    </Pressable>
  );
};

export default GradientButton;
