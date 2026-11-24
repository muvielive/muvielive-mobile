import React, { useState } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

interface FloatingTextareaProps
  extends Omit<TextInputProps, 'multiline' | 'onChangeText' | 'style' | 'value'> {
  label: string;
  value: string;
  required?: boolean;
  onChangeText: (text: string) => void;
  containerClassName?: string;
  inputClassName?: string;
  style?: TextInputProps['style'];
}

export default function FloatingTextarea({
  label,
  value,
  required = false,
  onChangeText,
  containerClassName = '',
  inputClassName = '',
  accessibilityLabel,
  onFocus,
  onBlur,
  style,
  ...textInputProps
}: FloatingTextareaProps) {
  const [isFocused, setIsFocused] = useState(false);
  const isFloating = isFocused || value.length > 0;

  return (
    <View
      className={`relative ${containerClassName} ${
        isFocused ? 'border-[#DD171E]' : ''
      }`}
    >
      <Text
        pointerEvents="none"
        className={`text-white absolute left-3 z-10 native:transition-all duration-200 ${
          isFloating
            ? 'top-2.5 left-2 px-1 text-sm text-white/50'
            : 'top-3.5 text-base text-gray-400'
        }`}
      >
        {label}
        {required && value.length === 0 && <Text className="text-red-500"> *</Text>}
      </Text>

      <TextInput
        {...textInputProps}
        value={value}
        onChangeText={onChangeText}
        multiline
        textAlignVertical="top"
        accessibilityLabel={accessibilityLabel ?? label}
        onFocus={event => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={event => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        className={`w-full min-h-32 ${inputClassName} ${isFloating ? 'pt-4' : 'pt-0'}`}
        style={style}
      />
    </View>
  );
}
