
import React, { useMemo, useState } from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

export interface SelectOption<T = string> {
    label: string;
    value: T;
    disabled?: boolean;
}

interface SelectDropdownProps<T> {
    label?: string;
    placeholder?: string;
    options: SelectOption<T>[];
    value: T | null;
    onChange: (value: T) => void;

    error?: string;
    helperText?: string;
    disabled?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    emptyMessage?: string;
    required?: boolean;

    getKey?: (option: SelectOption<T>) => string;
    modalTitle?: string;
    containerClass?: string;
    labelClass?: string;
    placeholderClass?: string;
}

export default function SelectDropdown<T>({
    label = '',
    placeholder = 'Select an option',
    options,
    value,
    onChange,
    error,
    helperText,
    disabled = false,
    searchable = true,
    searchPlaceholder = 'Search options...',
    emptyMessage = 'No options found',
    required = false,
    getKey,
    modalTitle,
    containerClass,
    labelClass='',
    placeholderClass=''
}: SelectDropdownProps<T>) {
    const [visible, setVisible] = useState(false);
    const [search, setSearch] = useState('');

    const selectedOption = options.find(
        (option) => Object.is(option.value, value),
    );

    const filteredOptions = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return options;

        return options.filter((option) =>
            option.label.toLowerCase().includes(query),
        );
    }, [options, search]);

    const closeDropdown = () => {
        setVisible(false);
        setSearch('');
    };

    const selectOption = (option: SelectOption<T>) => {
        if (option.disabled) return;

        onChange(option.value);
        closeDropdown();
    };

    return (
        <View className={containerClass}>
            {label ? (
                <Text className={`mb-2 text-sm font-semibold text-slate-700 ${labelClass}`}>
                    {label}
                    {required ? (
                        <Text className="text-red-500"> *</Text>
                    ) : null}
                </Text>
            ) : null}

            {/* Select trigger */}
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={label || placeholder}
                accessibilityState={{ disabled, expanded: visible }}
                disabled={disabled}
                onPress={() => setVisible(true)}
                className={`min-h-12 flex-row items-center justify-between rounded-xl border px-3 py-3 ${error
                    ? 'border-red-500 bg-red-50'
                    : visible
                        ? 'border-white/50 bg-black'
                        : 'border-white bg-black'
                    } `}
            >
                <Text
                    numberOfLines={1}
                    className={`flex-1 pr-3 text-sm ${placeholderClass} ${selectedOption
                        ? 'font-medium text-white'
                        : 'text-white'
                        }`}
                >
                    {selectedOption?.label ?? placeholder}
                </Text>

                <Ionicons name="chevron-down" size={20} color="#fff" />
            </Pressable>

            {error ? (
                <Text className="mt-1.5 text-xs text-red-500">
                    {error}
                </Text>
            ) : helperText ? (
                <Text className="mt-1.5 text-xs text-slate-500">
                    {helperText}
                </Text>
            ) : null}

            {/* Dropdown modal */}
            <Modal
                visible={visible}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={closeDropdown}
            >
                <View className="flex-1 justify-center px-5 py-8">
                    {/* Backdrop */}
                    <Pressable
                        accessibilityLabel="Close dropdown"
                        onPress={closeDropdown}
                        className="absolute inset-0 bg-black/50"
                    />

                    {/* Modal content */}
                    <View className="max-h-[75%] overflow-hidden rounded-2xl bg-black border border-white/30 shadow-2xl">
                        <View className="border-b border-white/20 px-5 pb-4 pt-5">
                            <View className="mb-4 flex-row items-center justify-between">
                                <Text className="flex-1 text-lg text-white">
                                    {modalTitle || label || 'Select an option'}
                                </Text>

                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel="Close"
                                    onPress={closeDropdown}
                                    hitSlop={10}
                                    className="ml-3 h-9 w-9 items-center justify-center rounded-full bg-black"
                                >
                                    <Ionicons name="close" size={20} color="#fff" />
                                </Pressable>
                            </View>

                            {searchable ? (
                                <View className="flex-row items-center rounded-xl border border-white/50 bg-black px-3">

                                    <Ionicons name="search" size={16} color="#fff" />


                                    <TextInput
                                        value={search}
                                        onChangeText={setSearch}
                                        placeholder={searchPlaceholder}
                                        placeholderTextColor="#94A3B8"
                                        autoCorrect={false}
                                        className="h-11 flex-1 text-sm text-slate-200"
                                        returnKeyType="search"
                                        accessibilityLabel={searchPlaceholder}
                                    />

                                    {search.length > 0 ? (
                                        <Pressable
                                            onPress={() => setSearch('')}
                                            hitSlop={8}
                                        >
                                            <Ionicons name="close" size={15} color="#fff" />
                                        </Pressable>
                                    ) : null}
                                </View>
                            ) : null}
                        </View>

                        <FlatList
                            data={filteredOptions}
                            keyExtractor={(item, index) =>
                                getKey
                                    ? getKey(item)
                                    : `${String(item.value)}-${index}`
                            }
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                            initialNumToRender={15}
                            maxToRenderPerBatch={15}
                            windowSize={7}
                            ListEmptyComponent={
                                <View className="items-center px-5 py-12">
                                    <Text className="text-sm font-medium text-slate-500">
                                        {emptyMessage}
                                    </Text>
                                </View>
                            }
                            renderItem={({ item }) => {
                                const isSelected = Object.is(item.value, value);

                                return (
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityState={{
                                            selected: isSelected,
                                            disabled: !!item.disabled,
                                        }}
                                        disabled={item.disabled}
                                        onPress={() => selectOption(item)}
                                        className={`mx-3 my-0.5 min-h-8 flex-row items-center justify-between rounded-xl px-3 py-2 ${isSelected ? 'py-3 bg-red-50' : 'bg-black'
                                            } ${item.disabled ? 'opacity-40' : ''}`}
                                    >
                                        <Text
                                            className={`flex-1 pr-3 text-sm ${isSelected
                                                ? 'font-bold text-red-700'
                                                : 'text-white'
                                                }`}
                                        >
                                            {item.label}
                                        </Text>

                                        {isSelected ? (
                                            <View className="h-5 w-5 items-center justify-center rounded-full bg-red-600">
                                                <Text className="text-xs font-bold text-white">
                                                    ✓
                                                </Text>
                                            </View>
                                        ) : null}
                                    </Pressable>
                                );
                            }}
                        />

                        <View className="border-t border-white/20 px-5 py-3">
                            <Text className="text-center text-sm text-slate-100">
                                {filteredOptions.length}{' '}
                                {filteredOptions.length === 1 ? 'option' : 'options'}
                            </Text>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}
