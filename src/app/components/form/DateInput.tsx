
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import Ionicons from "react-native-vector-icons/Ionicons";

interface DateInputProps {
  label?: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  mode?: "date" | "time";
  className?: string;
}

const formatDate = (
  date: Date | null,
  mode: "date" | "time"
): string => {
  if (!date) return "";

  if (mode === "time") {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function DateInput({
  label,
  value,
  onChange,
  placeholder = "Select date",
  error,
  required = false,
  disabled = false,
  minimumDate,
  maximumDate,
  mode = "date",
  className = "",
}: DateInputProps) {
  const [visible, setVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(
    value ?? new Date()
  );

  const openPicker = () => {
    if (disabled) return;

    setSelectedDate(value ?? new Date());
    setVisible(true);
  };

  const handleChange = (
    event: DateTimePickerEvent,
    date?: Date
  ) => {
    if (Platform.OS === "android") {
      setVisible(false);
    }

    if (event.type === "dismissed" || !date) {
      return;
    }

    if (Platform.OS === "ios") {
      setSelectedDate(date);
    } else {
      onChange(date);
    }
  };

  const confirmDate = () => {
    onChange(selectedDate);
    setVisible(false);
  };

  return (
    <View className={`w-full ${className}`}>
      {label ? (
        <Text className="mb-2 text-sm font-medium text-white">
          {label}
          {required && (
            <Text className="text-red-400"> *</Text>
          )}
        </Text>
      ) : null}

      <Pressable
        onPress={openPicker}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
        className={`min-h-[54px] flex-row items-center justify-between rounded-xl border px-4 ${
          error
            ? "border-red-500"
            : "border-neutral-700"
        } ${
          disabled
            ? "bg-neutral-900 opacity-50"
            : "bg-neutral-900"
        }`}
      >
        <View className="flex-1 flex-row items-center">
          <Ionicons
            name={mode === "date" ? "calendar-outline" : "time-outline"}
            size={20}
            color={error ? "#F87171" : "#A3A3A3"}
          />

          <Text
            className={`ml-3 text-sm ${
              value ? "text-white" : "text-neutral-500"
            }`}
          >
            {value ? formatDate(value, mode) : placeholder}
          </Text>
        </View>

       <Ionicons
          name="chevron-down"
          size={18}
          color="#A3A3A3"
        />
      </Pressable>

      {error ? (
        <Text
          accessibilityRole="alert"
          className="mt-2 text-xs text-red-400"
        >
          {error}
        </Text>
      ) : null}

      {visible && Platform.OS === "android" && (
        <DateTimePicker
          value={selectedDate}
          mode={mode}
          display="default"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onChange={handleChange}
          themeVariant="dark"
        />
      )}

      {visible && Platform.OS === "ios" && (
        <Modal
          transparent
          animationType="slide"
          visible={visible}
          onRequestClose={() => setVisible(false)}
        >
          <Pressable
            className="flex-1 justify-end bg-black/60"
            onPress={() => setVisible(false)}
          >
            <Pressable
              onPress={() => {}}
              className="rounded-t-3xl border-t border-neutral-700 bg-neutral-950 px-5 pb-8 pt-5"
            >
              <View className="mb-4 flex-row items-center justify-between">
                <Pressable onPress={() => setVisible(false)}>
                  <Text className="text-base text-neutral-400">
                    Cancel
                  </Text>
                </Pressable>

                <Text className="text-base font-semibold text-white">
                  {mode === "date" ? "Select date" : "Select time"}
                </Text>

                <Pressable onPress={confirmDate}>
                  <Text className="text-base font-semibold text-green-400">
                    Done
                  </Text>
                </Pressable>
              </View>

              <DateTimePicker
                value={selectedDate}
                mode={mode}
                display="spinner"
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                onChange={handleChange}
                themeVariant="dark"
                textColor="#FFFFFF"
                style={{ height: 180 }}
              />
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}
