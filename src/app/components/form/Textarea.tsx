
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TextInputProps,
} from 'react-native';

interface TextareaProps extends Omit<TextInputProps, 'style'> {
    label?: string;
    error?: string;
    helperText?: string;
    containerClassName?: string;
    inputClassName?: string;
    labelClassName?: string;
    errorClassName?: string;
    helperClassName?: string;
    required?: boolean;
    showCharacterCount?: boolean;
    maxLength?: number;
    minHeight?: number;
}

const Textarea: React.FC<TextareaProps> = ({
    label,
    error,
    helperText,
    containerClassName = '',
    inputClassName = '',
    labelClassName = '',
    errorClassName = '',
    helperClassName = '',
    required = false,
    showCharacterCount = false,
    maxLength,
    minHeight = 120,
    value,
    defaultValue,
    onChangeText,
    editable = true,
    ...props
}) => {
    const [internalValue, setInternalValue] = useState(
        defaultValue ?? ''
    );

    const currentValue = value !== undefined
        ? String(value)
        : internalValue;

    const handleChangeText = (text: string) => {
        if (value === undefined) {
            setInternalValue(text);
        }

        onChangeText?.(text);
    };

    return (
        <View className={`w-full ${containerClassName}`}>
            {label && (
                <Text
                    className={`text-xl font-bold text-white mb-2 ${labelClassName}`}
                >
                    {label}
                    {required && (
                        <Text className="text-red-500"> *</Text>
                    )}
                </Text>
            )}

            <View
                className={`
                    border rounded-xl bg-[#1c1c1e] px-2
                    ${error ? 'border-red-500' : 'border-white/70'}
                    ${!editable ? 'bg-[#1c1c1e] opacity-70' : ''}
                `}
            >
                <TextInput
                    {...props}
                    multiline
                    editable={editable}
                    value={currentValue}
                    onChangeText={handleChangeText}
                    maxLength={maxLength}
                    textAlignVertical="top"
                    placeholderTextColor="#9CA3AF"
                    className={`
                        w-full px-4 py-3
                        text-sm text-white
                        ${inputClassName}
                    `}
                    style={[
                        { minHeight },
                    ]}
                />
            </View>

            <View className="flex-row justify-between items-start mt-2 mx-2">
                <View className="flex-1 px-2">
                    {error ? (
                        <Text
                            className={`text-xs text-red-500 ${errorClassName}`}
                        >
                            {error}
                        </Text>
                    ) : helperText ? (
                        <Text
                            className={`text-xs text-white/80 ${helperClassName}`}
                        >
                            {helperText}
                        </Text>
                    ) : null}
                </View>

                {showCharacterCount && maxLength !== undefined && (
                    <Text className="text-xs text-white/80 ml-2">
                        {currentValue.length}/{maxLength}
                    </Text>
                )}
            </View>
        </View>
    );
};

export default Textarea;
