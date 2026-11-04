
import React from "react";
import {
  Pressable,
  Text,
  View,
} from "react-native";

export interface RadioOption<T extends string | number = string> {
  label: string;
  value: T;
  description?: string;
  disabled?: boolean;
}

interface RadioInputProps<T extends string | number = string> {
  label?: string;
  value: T | null;
  options: RadioOption<T>[];
  onChange: (value: T) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  direction?: "vertical" | "horizontal";
  className?: string;
}

export default function RadioInput<T extends string | number = string>({
  label,
  value,
  options,
  onChange,
  error,
  disabled = false,
  required = false,
  direction = "vertical",
  className = "",
}: RadioInputProps<T>) {
  return (
    <View className={`w-full ${className}`}>
      {label && (
        <Text className="mb-3 text-xl text-white">
          {label}
          {required && <Text className="text-red-500"> *</Text>}
        </Text>
      )}

      <View
        className={
          direction === "horizontal"
            ? "flex-row flex-wrap gap-4"
            : "flex-col gap-4"
        }
      >
        {options.map((option, index) => {
          const selected = value === option.value;
          const isDisabled = disabled || option.disabled;

          return (
            <Pressable
              key={`${option.value}-${index}`}
              onPress={() => {
                if (!isDisabled && !selected) {
                  onChange(option.value);
                }
              }}
              disabled={isDisabled}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{
                checked: selected,
                disabled: Boolean(isDisabled),
              }}
              className={`flex-row items-center ${
                isDisabled ? "opacity-50" : ""
              }`}
            >
              {/* Radio circle */}
              <View
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                  selected
                    ? "border-primary"
                    : "border-white/50"
                }`}
              >
                {selected && (
                  <View className="h-3 w-3 rounded-full bg-primary" />
                )}
              </View>

              {/* Option label and description */}
              <View className="ml-3 flex-1">
                <Text className="text-md text-white">
                  {option.label}
                </Text>

                {option.description && (
                  <Text className="mt-1 text-sm text-white">
                    {option.description}
                  </Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      {error && (
        <Text
          accessibilityRole="alert"
          className="mt-2 text-xs text-red-500"
        >
          {error}
        </Text>
      )}
    </View>
  );
}
