
import Ionicons from "react-native-vector-icons/Ionicons";
import React from "react";
import {
  Image,
  ImageSource,
  Pressable,
  Text,
  View,
} from "react-native";

export interface RadioOption<T extends string | number = string> {
  label: string;
  value: T;
  description?: string;
  disabled?: boolean;
  icon?: string;
  image?: ImageSource;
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
  labelClass?: string;
  descClass?: string;
  circlePosition?: string;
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
  labelClass = "",
  descClass = "",
  circlePosition = "left",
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
              className={`flex-row items-center ${isDisabled ? "opacity-50" : ""
                }`}
            >
              {/* Radio circle */}
              {circlePosition === 'left' &&
                <>
                  <View
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${selected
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
                    <Text className={`${labelClass ? labelClass : 'text-md text-white'}`}>
                      {option.label}
                    </Text>

                    {option.description && (
                      <Text className={`${descClass ? descClass : 'text-sm text-white'} `}>
                        {option.description}
                      </Text>
                    )}
                  </View>
                </>
              }

              {circlePosition === 'right' &&
                <View className="flex-row items-center justify-between pr-8">
                  {/* Option label and description */}
                  <View className="flex-row items-center justify-start gap-2">
                    {option.image &&
                      <Image
                        source={option.image}
                        resizeMode="contain"
                        className="h-10 w-10 justify-center"
                      />}
                    {option.icon &&
                      <Ionicons
                        name={option.icon} size={20} color="#fff"
                      />}
                    <View className="flex-1">
                      <Text className={`${labelClass ? labelClass : 'text-md text-white'}`}>
                        {option.label}
                      </Text>

                      {option.description && (
                        <Text className={`${descClass ? descClass : 'text-sm text-white'} `}>
                          {option.description}
                        </Text>
                      )}
                    </View>
                  </View>

                  <View
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${selected
                      ? "border-primary"
                      : "border-white/50"
                      }`}
                  >
                    {selected && (
                      <View className="h-3 w-3 rounded-full bg-primary" />
                    )}
                  </View>
                </View>
              }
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
