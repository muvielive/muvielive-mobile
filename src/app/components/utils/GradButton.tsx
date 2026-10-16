import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ButtonProps extends PressableProps {
  title: string;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
}

export default function GradButton({
  title,
  loading = false,
  disabled = false,
  icon = '',
  onClick,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <>
      <Pressable
        {...props}
        disabled={isDisabled}
        onPress={onClick}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <LinearGradient
            colors={['#DD171E', '#FF323E']}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 50,
              paddingVertical: 15,
            }}
          >
            {icon && <Ionicons name="play" size={24} color="#ffffff" />}

            <Text className="ml-2 font-bold text-xl text-white">{title}</Text>
          </LinearGradient>
        )}
      </Pressable>
    </>
  );
}
