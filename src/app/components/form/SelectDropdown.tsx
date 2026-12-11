
import React, { useMemo, useRef, useState } from 'react';

import {
    FlatList,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
    type HostInstance,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

export interface SelectOption {
    label: string;
    value: string;
    disabled?: boolean;
}

interface BaseSelectDropdownProps {
    label?: string;
    placeholder?: string;
    options: SelectOption[];

    error?: string;
    helperText?: string;
    disabled?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    emptyMessage?: string;
    required?: boolean;
    showFooter?: boolean;

    getKey?: (option: SelectOption) => string;
    modalTitle?: string;
    containerClass?: string;
    labelClass?: string;
    placeholderClass?: string;
    triggerClass?: string;

    modalPosition?: 'center' | 'auto' | 'above' | 'below';
}

// Preserve existing single-select API
interface SingleSelectProps extends BaseSelectDropdownProps {
    multiple?: false;
    value: string;
    onChange: (value: string) => void;
}

// Multiple-select API
interface MultipleSelectProps extends BaseSelectDropdownProps {
    multiple: true;
    value: string[];
    onChange: (value: string[]) => void;
}

export type SelectDropdownProps =
    | SingleSelectProps
    | MultipleSelectProps;

export default function SelectDropdown(props: SelectDropdownProps) {
    const {
        label = '',
        placeholder = 'Select an option',
        options,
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
        labelClass = '',
        placeholderClass = '',
        triggerClass = '',
        showFooter = true,
        modalPosition = 'center',
    } = props;

    const multiple = props.multiple === true;

    const [visible, setVisible] = useState(false);
    const [search, setSearch] = useState('');

    const triggerRef = useRef<HostInstance>(null);

    const [anchorLayout, setAnchorLayout] = useState<{
        y: number;
        height: number;
    } | null>(null);

    const [modalLayout, setModalLayout] = useState({
        height: 0,
        contentHeight: 0,
    });

    // Normalize selected values for both modes
    const selectedValues = useMemo(() => {
        if (props.multiple) {
            return Array.isArray(props.value) ? props.value : [];
        }

        return props.value ? [props.value] : [];
    }, [props.multiple, props.value]);

    const selectedOptions = useMemo(
        () => options.filter(option =>
            selectedValues.includes(option.value)
        ),
        [options, selectedValues],
    );

    const selectedLabel = selectedOptions
        .map(option => option.label)
        .join(', ');

    // Calculate modal position
    const positionedPopup = useMemo(() => {
        if (
            modalPosition === 'center' ||
            !anchorLayout ||
            modalLayout.height <= 0
        ) {
            return null;
        }

        const margin = 32;
        const gap = 8;

        const availableAbove = Math.max(
            0,
            anchorLayout.y - margin - gap,
        );

        const availableBelow = Math.max(
            0,
            modalLayout.height -
                anchorLayout.y -
                anchorLayout.height -
                margin -
                gap,
        );

        const desiredHeight =
            modalLayout.contentHeight ||
            modalLayout.height * 0.75;

        const placement =
            modalPosition === 'auto'
                ? desiredHeight <= availableBelow ||
                  availableBelow >= availableAbove
                    ? 'below'
                    : 'above'
                : modalPosition;

        const availableHeight =
            placement === 'above'
                ? availableAbove
                : availableBelow;

        const maxHeight = Math.max(
            1,
            Math.min(
                modalLayout.height * 0.75,
                availableHeight,
            ),
        );

        const popupHeight = Math.min(
            desiredHeight,
            maxHeight,
        );

        return {
            top:
                placement === 'above'
                    ? Math.max(
                          margin,
                          anchorLayout.y - gap - popupHeight,
                      )
                    : anchorLayout.y +
                      anchorLayout.height +
                      gap,
            maxHeight,
        };
    }, [anchorLayout, modalLayout, modalPosition]);

    // Search filtering
    const filteredOptions = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return options;

        return options.filter(option =>
            option.label.toLowerCase().includes(query),
        );
    }, [options, search]);

    const closeDropdown = () => {
        setVisible(false);
        setSearch('');
    };

    const openDropdown = () => {
        triggerRef.current?.measureInWindow(
            (_x, y, _width, height) => {
                setAnchorLayout({ y, height });
                setVisible(true);
            },
        );
    };

    // Toggle selected option
    const selectOption = (option: SelectOption) => {
        if (option.disabled) return;

        if (props.multiple) {
            const currentValues = Array.isArray(props.value)
                ? props.value
                : [];

            const isSelected = currentValues.includes(
                option.value,
            );

            const nextValues = isSelected
                ? currentValues.filter(
                      item => item !== option.value,
                  )
                : [...currentValues, option.value];

            props.onChange(nextValues);

            // Keep modal open for multiple selection
            return;
        }

        props.onChange(option.value);

        closeDropdown();
    };

    // Clear all selections
    const clearSelection = () => {
        if (props.multiple) {
            props.onChange([]);
        } else {
            props.onChange('');
        }
    };

    const isRequiredEmpty = selectedValues.length === 0;

    return (
        <View className={containerClass}>
            {/* Label */}
            {label ? (
                <Text
                    className={`mb-2 text-sm font-semibold text-slate-700 ${labelClass}`}
                >
                    {label}

                    {required ? (
                        <Text className="text-red-500"> *</Text>
                    ) : null}
                </Text>
            ) : null}

            {/* Select trigger */}
            <View ref={triggerRef} collapsable={false}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={label || placeholder}
                    accessibilityState={{
                        disabled,
                        expanded: visible,
                    }}
                    disabled={disabled}
                    onPress={openDropdown}
                    className={`${triggerClass} flex-row items-center justify-between rounded-xl border ${
                        error
                            ? 'border-red-500 bg-red-50'
                            : visible
                              ? 'border-white/50 bg-black'
                              : 'border-white bg-black'
                    }`}
                >
                    <Text
                        numberOfLines={1}
                        className={`flex-1 pr-3 text-sm ${placeholderClass} ${
                            selectedValues.length > 0
                                ? 'font-medium text-white'
                                : 'text-white'
                        }`}
                    >
                        {selectedValues.length > 0
                            ? selectedLabel
                            : placeholder}

                        {required && isRequiredEmpty ? (
                            <Text className="text-red-500">
                                {' '}*
                            </Text>
                        ) : null}
                    </Text>

                    <Ionicons
                        name="chevron-down"
                        size={20}
                        color="#fff"
                    />
                </Pressable>
            </View>

            {/* Error / Helper */}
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
                <View
                    className={`flex-1 ${
                        positionedPopup
                            ? ''
                            : 'justify-center px-5 py-8'
                    }`}
                    onLayout={event => {
                        const height =
                            event.nativeEvent.layout.height;

                        setModalLayout(current =>
                            current.height === height
                                ? current
                                : { ...current, height },
                        );
                    }}
                >
                    {/* Backdrop */}
                    <Pressable
                        accessibilityLabel="Close dropdown"
                        onPress={closeDropdown}
                        className="absolute inset-0 bg-black/50"
                    />

                    {/* Modal content */}
                    <View
                        onLayout={event => {
                            const contentHeight =
                                event.nativeEvent.layout.height;

                            setModalLayout(current =>
                                current.contentHeight === contentHeight
                                    ? current
                                    : {
                                          ...current,
                                          contentHeight,
                                      },
                            );
                        }}
                        style={
                            positionedPopup
                                ? {
                                      top: positionedPopup.top,
                                      maxHeight:
                                          positionedPopup.maxHeight,
                                  }
                                : undefined
                        }
                        className={`overflow-hidden rounded-2xl border border-white/70 bg-black shadow-2xl ${
                            positionedPopup
                                ? 'absolute left-5 right-5'
                                : 'max-h-[75%]'
                        }`}
                    >
                        {/* Header */}
                        <View className="border-b border-white/50 px-5 pt-5">
                            <View className="mb-4 flex-row items-center justify-between">
                                <Text className="flex-1 text-lg text-white">
                                    {modalTitle ||
                                        label ||
                                        'Select an option'}
                                </Text>

                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel="Close"
                                    onPress={closeDropdown}
                                    hitSlop={10}
                                    className="ml-3 h-9 w-9 items-center justify-center rounded-full bg-black"
                                >
                                    <Ionicons
                                        name="close"
                                        size={20}
                                        color="#fff"
                                    />
                                </Pressable>
                            </View>

                            {/* Search */}
                            {searchable ? (
                                <View className="flex-row items-center rounded-xl border border-white/50 bg-black px-3 pt-4">
                                    <Ionicons
                                        name="search"
                                        size={16}
                                        color="#fff"
                                    />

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
                                            onPress={() =>
                                                setSearch('')
                                            }
                                            hitSlop={8}
                                        >
                                            <Ionicons
                                                name="close"
                                                size={15}
                                                color="#fff"
                                            />
                                        </Pressable>
                                    ) : null}
                                </View>
                            ) : null}
                        </View>

                        {/* Options */}
                        <FlatList
                            data={filteredOptions}
                            keyExtractor={(item, index) =>
                                getKey
                                    ? getKey(item)
                                    : `${item.value}-${index}`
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
                                const isSelected =
                                    selectedValues.includes(
                                        item.value,
                                    );

                                return (
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityState={{
                                            selected: isSelected,
                                            disabled: !!item.disabled,
                                        }}
                                        disabled={item.disabled}
                                        onPress={() =>
                                            selectOption(item)
                                        }
                                        className={`mx-3 my-0.5 min-h-8 flex-row items-center justify-between rounded-xl px-3 py-2 ${
                                            isSelected
                                                ? 'bg-red-50 py-3'
                                                : 'bg-black'
                                        } ${
                                            item.disabled
                                                ? 'opacity-40'
                                                : ''
                                        }`}
                                    >
                                        <Text
                                            className={`flex-1 pr-3 text-md ${
                                                isSelected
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

                        {/* Footer */}
                        {showFooter ? (
                            <View className="border-t border-white/20 px-5 py-3">
                                {multiple ? (
                                    <View className="flex-row items-center justify-between">
                                        <View className="flex-row items-center">
                                            <Text className="text-sm text-slate-100">
                                                {selectedValues.length} selected
                                            </Text>

                                            {selectedValues.length > 0 ? (
                                                <Pressable
                                                    onPress={clearSelection}
                                                    className="ml-3"
                                                >
                                                    <Text className="text-sm font-medium text-red-400">
                                                        Clear
                                                    </Text>
                                                </Pressable>
                                            ) : null}
                                        </View>

                                        <Pressable
                                            onPress={closeDropdown}
                                            className="rounded-lg bg-red-600 px-5 py-2"
                                        >
                                            <Text className="text-sm font-semibold text-white">
                                                Done
                                            </Text>
                                        </Pressable>
                                    </View>
                                ) : (
                                    <Text className="text-center text-sm text-slate-100">
                                        {filteredOptions.length}{' '}
                                        {filteredOptions.length === 1
                                            ? 'option'
                                            : 'options'}
                                    </Text>
                                )}
                            </View>
                        ) : null}
                    </View>
                </View>
            </Modal>
        </View>
    );
}
