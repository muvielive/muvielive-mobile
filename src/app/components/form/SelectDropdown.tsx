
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
    showFooter?: boolean;

    getKey?: (option: SelectOption<T>) => string;
    modalTitle?: string;
    containerClass?: string;
    labelClass?: string;
    placeholderClass?: string;
    triggerClass?: string;
    modalPosition?: 'center' | 'auto' | 'above' | 'below';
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
    labelClass = '',
    placeholderClass = '',
    triggerClass='',
    showFooter = true,
    modalPosition = 'center'
}: SelectDropdownProps<T>) {
    const [visible, setVisible] = useState(false);
    const [search, setSearch] = useState('');
    const triggerRef = useRef<HostInstance>(null);
    const [anchorLayout, setAnchorLayout] = useState<{ y: number; height: number } | null>(null);
    const [modalLayout, setModalLayout] = useState({ height: 0, contentHeight: 0 });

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
        const availableAbove = Math.max(0, anchorLayout.y - margin - gap);
        const availableBelow = Math.max(
            0,
            modalLayout.height - anchorLayout.y - anchorLayout.height - margin - gap,
        );
        const desiredHeight = modalLayout.contentHeight || modalLayout.height * 0.75;
        const placement =
            modalPosition === 'auto'
                ? desiredHeight <= availableBelow || availableBelow >= availableAbove
                    ? 'below'
                    : 'above'
                : modalPosition;
        const availableHeight = placement === 'above' ? availableAbove : availableBelow;
        const maxHeight = Math.max(1, Math.min(modalLayout.height * 0.75, availableHeight));
        const popupHeight = Math.min(desiredHeight, maxHeight);

        return {
            top:
                placement === 'above'
                    ? Math.max(margin, anchorLayout.y - gap - popupHeight)
                    : anchorLayout.y + anchorLayout.height + gap,
            maxHeight,
        };
    }, [anchorLayout, modalLayout, modalPosition]);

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

    const openDropdown = () => {
        triggerRef.current?.measureInWindow((_x, y, _width, height) => {
            setAnchorLayout({ y, height });
            setVisible(true);
        });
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
                    {required && value?.length === 0  ? (
                        <Text className="text-red-500"> * </Text>
                    ) : null}
                </Text>
            ) : null}

            {/* Select trigger */}
            <View ref={triggerRef} collapsable={false}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={label || placeholder}
                    accessibilityState={{ disabled, expanded: visible }}
                    disabled={disabled}
                    onPress={openDropdown}
                    className={`${triggerClass} flex-row items-center justify-between rounded-xl border ${error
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
                        {required &&
                            <Text className="text-red-500"> *</Text>
                        }
                    </Text>

                    <Ionicons name="chevron-down" size={20} color="#fff" />
                </Pressable>
            </View>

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
                    className={`flex-1 ${positionedPopup ? '' : 'justify-center px-5 py-8'}`}
                    onLayout={event => {
                        const height = event.nativeEvent.layout.height;
                        setModalLayout(current =>
                            current.height === height ? current : { ...current, height },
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
                            const contentHeight = event.nativeEvent.layout.height;
                            setModalLayout(current =>
                                current.contentHeight === contentHeight
                                    ? current
                                    : { ...current, contentHeight },
                            );
                        }}
                        style={positionedPopup
                            ? {
                                top: positionedPopup.top,
                                maxHeight: positionedPopup.maxHeight,
                            }
                            : undefined}
                        className={`overflow-hidden rounded-2xl bg-black border border-white/70 shadow-2xl ${positionedPopup ? 'absolute left-5 right-5' : 'max-h-[75%]'}`}
                    >
                        <View className="border-b border-white/50 px-5 pt-5">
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
                                <View className="flex-row items-center rounded-xl border border-white/50 bg-black px-3 pt-4">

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
                                            className={`flex-1 pr-3 text-md ${isSelected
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
                        {showFooter &&
                            <View className="border-t border-white/20 px-5 py-3">
                                <Text className="text-center text-sm text-slate-100">
                                    {filteredOptions.length}{' '}
                                    {filteredOptions.length === 1 ? 'option' : 'options'}
                                </Text>
                            </View>
                        }
                    </View>
                </View>
            </Modal>
        </View>
    );
}
