import React from "react";
import {
    Text,
    TextInput,
    type TextInputProps,
    View,
} from "react-native";

interface InputProps extends TextInputProps {
    label?: string;
    value?: string;
    error?: string | undefined;
    onChangeText: (text: string) => void;
    secureTextEntry?: boolean;
    showPasswordToggle?: boolean;
    containerClassName?: string;
    inputClassName?: string;
}

export default function BorderlessInput({
    label,
    value,
    onChangeText,
    error,
    containerClassName = "",
    inputClassName = "",
    ...props
}: InputProps) {
    return (
        <View className={`w-full ${containerClassName}`}>
            {label && (
                <Text className="text-sm font-medium text-white">
                    {label}
                </Text>
            )}

            <TextInput
                {...props}
                placeholderTextColor="#9CA3AF"
                className={`
                h-12
                w-full
                rounded-xl
                bg-gray/50
                text-base
                text-white
                ${error ? "border-red-500" : ""}
                ${inputClassName}
                `}
                value={value}
                onChangeText={onChangeText}
            />

            {error && (
                <Text className="mt-1 text-sm text-red-500">
                    {error}
                </Text>
            )}
        </View>
    );
}

