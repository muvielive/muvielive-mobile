
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  type TextInputProps,
} from 'react-native';

interface DigitBoxProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  secureTextEntry?: boolean;
  disabled?: boolean;
  className?: string;
  boxClassName?: string;
  activeBoxClassName?: string;
  textClassName?: string;
  keyboardType?: TextInputProps['keyboardType'];
}

const DigitBox: React.FC<DigitBoxProps> = ({
  length = 6,
  value,
  onChange,
  onComplete,
  secureTextEntry = false,
  disabled = false,
  className = '',
  boxClassName = '',
  activeBoxClassName = 'border-blue-500',
  textClassName = 'text-white',
  keyboardType = 'number-pad',
}) => {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [isFocused, setIsFocused] = useState(false);

  const safeLength = Math.max(1, Math.floor(length));
  const code = value.slice(0, safeLength);
  const activeIndex = Math.min(code.length, safeLength - 1);

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, safeLength);

    onChange(digits);

    if (
      digits.length === safeLength &&
      code.length !== safeLength
    ) {
      onComplete?.(digits);
    }
  };

  return (
    <Pressable
      disabled={disabled}
      onPress={() => inputRef.current?.focus()}
      className={`relative flex-row justify-center ${className}`}
    >
      <View className="flex-row justify-center gap-2">
        {Array.from({ length: safeLength }, (_, index) => {
          const digit = code[index] ?? '';
          const isActive = isFocused && index === activeIndex;

          return (
            <View
              key={index}
              className={`h-14 w-12 items-center justify-center rounded-xl border-2 ${
                isActive
                  ? activeBoxClassName
                  : 'border-white'
              } ${boxClassName}`}
            >
              <Text
                className={`text-xl font-semibold ${textClassName}`}
              >
                {secureTextEntry && digit ? '•' : digit}
              </Text>
            </View>
          );
        })}
      </View>

      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={handleChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType={keyboardType}
        maxLength={safeLength}
        editable={!disabled}
        caretHidden
        selectTextOnFocus={false}
        contextMenuHidden={false}
        autoCorrect={false}
        spellCheck={false}
        accessibilityLabel="Verification code"
        className="absolute inset-0 h-full w-full opacity-0"
      />
    </Pressable>
  );
};

export default DigitBox;
