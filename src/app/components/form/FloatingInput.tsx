import React, { useState } from 'react';
import { View, TextInput, Text, Pressable, type KeyboardTypeOptions } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface FloatingInputProps {
  label: string;
  value: string;
  required?: boolean,
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  showPasswordToggle?: boolean;
  containerClassName?: string;
  inputClassName?: string;
}

export default function FloatingInput({
  label,
  value,
  required = false,
  placeholder,
  keyboardType,
  onChangeText,
  secureTextEntry = false,
  showPasswordToggle = false,
  containerClassName = '',
  inputClassName = ''
}: FloatingInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isFloating = isFocused || value.length > 0;
  const canTogglePasswordVisibility = secureTextEntry && showPasswordToggle;

  return (
    <View
      className={`relative ${containerClassName}`}
      style={isFocused ? { borderColor: '#DD171E' } : undefined}
    >
      <Text
        pointerEvents="none"
        className={`text-white absolute left-3 z-10 native:transition-all duration-200 ${isFloating
          ? 'top-2.5 left-2 px-1 text-sm text-white/50'
          : 'top-3.5 text-base text-gray-400'
          }`}
      >
        {label}
        {required && value.length === 0 &&
          <Text className="text-red-500"> *</Text>
        }
      </Text>
        
      <View className={` ${canTogglePasswordVisibility ? 'flex-row items-center' : undefined} ${isFloating ? 'mt-2 -mb-3' : ''}`}>
        <TextInput
          value={value}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          keyboardType={keyboardType}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`${canTogglePasswordVisibility ? 'flex-1' : 'w-full'} ${inputClassName}`}
        />
        {canTogglePasswordVisibility && (
          <Pressable
            onPress={() => setIsPasswordVisible(visible => !visible)}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            className={`px-3 ${isFloating ? '-mt-3' : ''}`}
            hitSlop={8}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={22}
              color="#FFFFFF"
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}
