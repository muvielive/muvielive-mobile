
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from 'react-native-vector-icons/Ionicons';

export interface WorkExperience {
  id: string;
  company_name: string;
  position: string;
  started_date: string;
  ended_date: string;
  currently_working: boolean;
}

interface PreviousWorkExperienceProps {
  value: WorkExperience[];
  onChange: (experiences: WorkExperience[]) => void;
  maxItems?: number;
}

const createExperience = (): WorkExperience => ({
  id: `${Date.now()}-${Math.random()}`,
  company_name: '',
  position: '',
  started_date: '',
  ended_date: '',
  currently_working: false,
});

// Parse YYYY-MM-DD as a local date to avoid timezone shifts.
const parseDate = (date: string): Date => {
  if (!date) return new Date();

  const [year, month, day] = date.split('-').map(Number);

  if (!year || !month || !day) return new Date();

  return new Date(year, month - 1, day);
};

const formatDate = (date: string) => {
  if (!date) return '';

  const parsed = parseDate(date);

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

const formatDateForStorage = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

const PreviousWorkExperience: React.FC<
  PreviousWorkExperienceProps
> = ({
  value = [],
  onChange,
  maxItems = 10,
}) => {
  const [datePicker, setDatePicker] = useState<{
    visible: boolean;
    id: string;
    field: 'started_date' | 'ended_date';
  }>({
    visible: false,
    id: '',
    field: 'started_date',
  });

  const [selectedDate, setSelectedDate] = useState(new Date());

  const updateExperience = useCallback(
    (
      id: string,
      field: keyof WorkExperience,
      fieldValue: any,
    ) => {
      onChange(
        value.map(item =>
          item.id === id
            ? { ...item, [field]: fieldValue }
            : item,
        ),
      );
    },
    [value, onChange],
  );

  const addExperience = () => {
    if (value.length >= maxItems) return;

    onChange([...value, createExperience()]);
  };

  const removeExperience = (id: string) => {
    onChange(value.filter(item => item.id !== id));
  };

  const closeDatePicker = () => {
    setDatePicker(prev => ({
      ...prev,
      visible: false,
    }));
  };

  const openDatePicker = (
    experience: WorkExperience,
    field: 'started_date' | 'ended_date',
  ) => {
    const existingDate = experience[field];

    setSelectedDate(
      existingDate ? parseDate(existingDate) : new Date(),
    );

    setDatePicker({
      visible: true,
      id: experience.id,
      field,
    });
  };

  const saveDate = (date: Date) => {
    updateExperience(
      datePicker.id,
      datePicker.field,
      formatDateForStorage(date),
    );

    closeDatePicker();
  };

  const handleDateChange = (
    event: any,
    date?: Date,
  ) => {
    if (event.type === 'dismissed') {
      closeDatePicker();
      return;
    }

    if (!date) return;

    setSelectedDate(date);

    // Android uses its native date dialog and confirms immediately.
    if (Platform.OS === 'android') {
      saveDate(date);
    }
  };

  const renderDateField = (
    experience: WorkExperience,
    field: 'started_date' | 'ended_date',
    label: string,
    disabled = false,
  ) => (
    <View className="flex-1">
      <Text className="mb-2 text-sm font-medium text-gray-300">
        {label}
      </Text>

      <TouchableOpacity
        disabled={disabled}
        onPress={() => openDatePicker(experience, field)}
        className={`h-12 flex-row items-center justify-between rounded-xl border border-white/10 bg-[#1C1C1E] px-3 ${
          disabled ? 'opacity-40' : ''
        }`}
        activeOpacity={0.7}
      >
        <Text
          className={`text-sm ${
            experience[field] ? 'text-white' : 'text-gray-500'
          }`}
        >
          {experience[field]
            ? formatDate(experience[field])
            : 'Select date'}
        </Text>

        <Ionicons
          name="calendar-outline"
          size={18}
          color="#9CA3AF"
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <View className="w-full">
      <View className="mb-5">
        <Text className="text-lg font-bold text-white">
          Previous Work Experience
        </Text>

        <Text className="mt-1 text-sm text-white/70">
          Add your employment history and professional experience.
        </Text>
      </View>

      <View className="gap-4">
        {value.map((experience, index) => (
          <View
            key={experience.id}
            className="w-full bg-black border border-white/70 bg-gray rounded-xl py-4 px-4"
          >
            {/* Card Header */}
            <View className="mb-5 flex-row items-center justify-between">
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-full bg-[#EF233C]/10">
                  <Ionicons
                    name="briefcase-outline"
                    size={18}
                    color="#EF233C"
                  />
                </View>

                <View>
                  <Text className="text-xl font-semibold text-white">
                    Experience {index + 1}
                  </Text>

                  <Text className="text-sm text-white/70">
                    Employment details
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => removeExperience(experience.id)}
                className="h-9 w-9 items-center justify-center rounded-full bg-red-500/10"
              >
                <Ionicons
                  name="trash-outline"
                  size={17}
                  color="#EF4444"
                />
              </TouchableOpacity>
            </View>

            {/* Company Name */}
            <View className="mb-4">
              <View className="mb-2 flex-row justify-between">
                <Text className="text-sm font-medium text-white">
                  Company Name
                </Text>

                <Text className="text-xs text-gray-500">
                  {experience.company_name.length}/50
                </Text>
              </View>

              <TextInput
                value={experience.company_name}
                onChangeText={text =>
                  updateExperience(
                    experience.id,
                    'company_name',
                    text.slice(0, 50),
                  )
                }
                placeholder="Enter company name"
                placeholderTextColor="#6B7280"
                maxLength={50}
                className="h-12 rounded-xl border border-white/10 bg-[#1C1C1E] px-4 text-sm text-white"
              />
            </View>

            {/* Position */}
            <View className="mb-4">
              <View className="mb-2 flex-row justify-between">
                <Text className="text-sm font-medium text-gray-300">
                  Position / Job Title
                </Text>

                <Text className="text-xs text-gray-500">
                  {experience.position.length}/50
                </Text>
              </View>

              <TextInput
                value={experience.position}
                onChangeText={text =>
                  updateExperience(
                    experience.id,
                    'position',
                    text.slice(0, 50),
                  )
                }
                placeholder="e.g. Software Engineer"
                placeholderTextColor="#6B7280"
                maxLength={50}
                className="h-12 rounded-xl border border-white/10 bg-[#1C1C1E] px-4 text-sm text-white"
              />
            </View>

            {/* Dates */}
            <View className="mb-4 flex-row gap-3">
              {renderDateField(
                experience,
                'started_date',
                'Started Date',
              )}

              {renderDateField(
                experience,
                'ended_date',
                'Ended Date',
                experience.currently_working,
              )}
            </View>

            {/* Currently Working */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                const currentlyWorking =
                  !experience.currently_working;

                onChange(
                  value.map(item =>
                    item.id === experience.id
                      ? {
                          ...item,
                          currently_working: currentlyWorking,
                          ended_date: currentlyWorking
                            ? ''
                            : item.ended_date,
                        }
                      : item,
                  ),
                );
              }}
              className="flex-row items-center"
            >
              <View
                className={`mr-3 h-5 w-5 items-center justify-center rounded-md border ${
                  experience.currently_working
                    ? 'border-[#EF233C] bg-[#EF233C]'
                    : 'border-gray-500 bg-transparent'
                }`}
              >
                {experience.currently_working && (
                  <Ionicons
                    name="checkmark"
                    size={14}
                    color="#FFFFFF"
                  />
                )}
              </View>

              <Text className="text-sm text-gray-300">
                I currently work here
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Add More */}
      {value.length < maxItems && (
        <TouchableOpacity
          onPress={addExperience}
          activeOpacity={0.7}
          className="mt-4 h-12 flex-row items-center justify-center rounded-xl border border-dashed border-[#EF233C]/60 bg-[#EF233C]/5"
        >
          <Ionicons
            name="add-circle-outline"
            size={20}
            color="#EF233C"
          />

          <Text className="ml-2 text-sm font-semibold text-[#EF233C]">
            Add More Experience
          </Text>
        </TouchableOpacity>
      )}

      {/* Android Native Date Picker */}
      {Platform.OS === 'android' && datePicker.visible && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={handleDateChange}
        />
      )}

      {/* iOS Date Picker Modal */}
      {Platform.OS === 'ios' && (
        <Modal
          visible={datePicker.visible}
          transparent
          animationType="slide"
          onRequestClose={closeDatePicker}
        >
          <View className="flex-1 justify-end bg-black/60">
            <View className="rounded-t-3xl border-t border-white/10 bg-[#1C1C1E] px-5 pb-8 pt-5">
              <View className="mb-5 flex-row items-center justify-between">
                <TouchableOpacity onPress={closeDatePicker}>
                  <Text className="text-sm text-gray-400">
                    Cancel
                  </Text>
                </TouchableOpacity>

                <Text className="text-base font-semibold text-white">
                  Select Date
                </Text>

                <TouchableOpacity
                  onPress={() => saveDate(selectedDate)}
                >
                  <Text className="text-sm font-semibold text-[#EF233C]">
                    Done
                  </Text>
                </TouchableOpacity>
              </View>

              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="spinner"
                maximumDate={new Date()}
                onChange={handleDateChange}
                themeVariant="dark"
                textColor="#FFFFFF"
              />
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

export default PreviousWorkExperience;
