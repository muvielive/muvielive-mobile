
import React from 'react';
import {
  View,
  TextInput,
  Pressable,
  TextInputProps,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface SearchInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  onSearch?: (text: string) => void;
  placeholder?: string;
  containerClassName?: string;
  inputClassName?: string;
  iconColor?: string;
  placeholderColor?: string;
}

const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChangeText,
  onSearch,
  placeholder = 'Search...',
  containerClassName = '',
  inputClassName = '',
  iconColor = '#999999',
  placeholderColor = '#888888',
  ...textInputProps
}) => {
  const hasValue = value.trim().length > 0;

  const handleClear = () => {
    onChangeText('');
  };

  return (
    <View
      className={`flex-row items-center rounded-full border px-4 h-12 ${containerClassName}`}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderColor}
        returnKeyType="search"
        onSubmitEditing={() => onSearch?.(value)}
        className={`flex-1 text-white text-lg p-0 ${inputClassName}`}
        style={{ includeFontPadding: false }}
        {...textInputProps}
      />

      {hasValue ? (
        <Pressable
          onPress={handleClear}
          hitSlop={10}
          className="items-center justify-center ml-2"
        >
          <Ionicons
            name="close-circle"
            size={21}
            color={iconColor}
          />
        </Pressable>
      ) : (
        <Pressable
          onPress={() => onSearch?.(value)}
          hitSlop={10}
          className="items-center justify-center ml-2"
        >
          <Ionicons
            name="search-outline"
            size={21}
            color={iconColor}
          />
        </Pressable>
      )}
    </View>
  );
};

export default SearchInput;
