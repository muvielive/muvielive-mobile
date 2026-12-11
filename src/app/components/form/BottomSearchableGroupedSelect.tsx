
import React, { useCallback, useMemo, useState } from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AppActivityIndicator from '../ui/AppActivityIndicator';

export interface SelectChild<T = string> {
    label: string;
    value: T;
    description?: string;
    disabled?: boolean;
    options?: SelectChild<T>[];
}

export interface SelectGroup<T = string> {
    label: string;
    value: T;
    description?: string;
    disabled?: boolean;
    options: SelectChild<T>[];
}

interface SearchableGroupedSelectProps<T = string> {
    groups: SelectGroup<T>[];
    value?: T | null;
    onChange: (
        value: T | null,
        selected: SelectChild<T> | SelectGroup<T> | null,
        type: 'parent' | 'child' | null,
    ) => void;

    label?: string;
    required?: boolean;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    helperText?: string;
    error?: string;

    disabled?: boolean;
    loading?: boolean;
    loadingText?: string;
    clearable?: boolean;
    searchable?: boolean;

    // NEW: Controls whether parent categories can be selected.
    parentClickable?: boolean;

    className?: string;
    triggerClassName?: string;
    dropdownClassName?: string;

    loadGroupOptions?: (
        group: SelectChild<T> | SelectGroup<T>,
    ) => Promise<SelectChild<T>[]>;
}

export function SearchableGroupedSelect<T = string>({
    groups,
    value,
    onChange,
    label,
    required = false,
    placeholder = 'Select an option',
    searchPlaceholder = 'Search...',
    emptyMessage = 'No options found',
    helperText,
    error,
    disabled = false,
    loading = false,
    loadingText = 'Loading...',
    clearable = true,
    searchable = true,
    parentClickable = true,
    className = '',
    triggerClassName = '',
    dropdownClassName = '',
    loadGroupOptions,
}: SearchableGroupedSelectProps<T>) {
    const [visible, setVisible] = useState(false);
    const [search, setSearch] = useState('');
    const [internalValue, setInternalValue] = useState<T | null>(null);

    const [loadedOptions, setLoadedOptions] = useState<
        Record<string, SelectChild<T>[]>
    >({});

    const [expandedOptions, setExpandedOptions] = useState<
        Record<string, boolean>
    >({});

    const [loadingOptionKeys, setLoadingOptionKeys] = useState<
        Record<string, boolean>
    >({});

    const [optionLoadErrors, setOptionLoadErrors] = useState<
        Record<string, boolean>
    >({});

    const [loadingChildren, setLoadingChildren] = useState(false);
    const [childrenLoadError, setChildrenLoadError] = useState(false);

    const isControlled = value !== undefined;
    const selectedValue = isControlled ? value : internalValue;

    const getOptionKey = useCallback(
        (option: SelectChild<T> | SelectGroup<T>) =>
            String(option.value),
        [],
    );

    const getOptionChildren = useCallback(
        (option: SelectChild<T>) =>
            loadedOptions[getOptionKey(option)] ?? option.options ?? [],
        [getOptionKey, loadedOptions],
    );

    const groupsWithOptions = useMemo(
        () =>
            groups.map(group => ({
                group,
                options:
                    loadedOptions[String(group.value)] ?? group.options,
            })),
        [groups, loadedOptions],
    );

    // Find selected option at any nesting level.
    const selectedOption = useMemo(() => {
        const findSelectedChild = (
            options: SelectChild<T>[],
        ): SelectChild<T> | null => {
            for (const option of options) {
                if (Object.is(option.value, selectedValue)) {
                    return option;
                }

                const selectedChild = findSelectedChild(
                    getOptionChildren(option),
                );

                if (selectedChild) return selectedChild;
            }

            return null;
        };

        for (const { group, options } of groupsWithOptions) {
            if (Object.is(group.value, selectedValue)) {
                return {
                    option: group,
                    type: 'parent' as const,
                };
            }

            const child = findSelectedChild(options);

            if (child) {
                return {
                    option: child,
                    type: 'child' as const,
                };
            }
        }

        return null;
    }, [getOptionChildren, groupsWithOptions, selectedValue]);

    // Recursive search through all nested children.
    const filterOptions = useCallback(
        (
            options: SelectChild<T>[],
            query: string,
        ): SelectChild<T>[] => {
            const filter = (
                items: SelectChild<T>[],
            ): SelectChild<T>[] =>
                items.flatMap(option => {
                    const children = getOptionChildren(option);
                    const matchingChildren = filter(children);

                    const matches =
                        option.label.toLowerCase().includes(query) ||
                        option.description?.toLowerCase().includes(query);

                    if (matches) {
                        return [{ ...option, options: children }];
                    }

                    return matchingChildren.length > 0
                        ? [{ ...option, options: matchingChildren }]
                        : [];
                });

            return filter(options);
        },
        [getOptionChildren],
    );

    const filteredGroups = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return groupsWithOptions;

        return groupsWithOptions.flatMap(({ group, options }) => {
            const parentMatches = group.label
                .toLowerCase()
                .includes(query);

            const matchingOptions = parentMatches
                ? options
                : filterOptions(options, query);

            return parentMatches || matchingOptions.length > 0
                ? [{ group, options: matchingOptions }]
                : [];
        });
    }, [filterOptions, groupsWithOptions, search]);

    const closeDropdown = () => {
        setVisible(false);
        setSearch('');
    };

    // Load top-level children.
    const loadMissingChildren = async () => {
        if (!loadGroupOptions || loadingChildren) return;

        const groupsToLoad = groups.filter(
            group =>
                group.options.length === 0 &&
                !Object.prototype.hasOwnProperty.call(
                    loadedOptions,
                    String(group.value),
                ),
        );

        if (groupsToLoad.length === 0) return;

        setLoadingChildren(true);
        setChildrenLoadError(false);

        try {
            const results = await Promise.all(
                groupsToLoad.map(async group => ({
                    key: String(group.value),
                    options: await loadGroupOptions(group),
                })),
            );

            setLoadedOptions(current => ({
                ...current,
                ...Object.fromEntries(
                    results.map(result => [
                        result.key,
                        result.options,
                    ]),
                ),
            }));
        } catch {
            setChildrenLoadError(true);
        } finally {
            setLoadingChildren(false);
        }
    };

    // Load children for any nested parent.
    const loadOptionChildren = async (
        option: SelectChild<T>,
    ) => {
        if (!loadGroupOptions) return;

        const key = getOptionKey(option);

        if (
            (option.options?.length ?? 0) > 0 ||
            Object.prototype.hasOwnProperty.call(
                loadedOptions,
                key,
            ) ||
            loadingOptionKeys[key]
        ) {
            return;
        }

        setLoadingOptionKeys(current => ({
            ...current,
            [key]: true,
        }));

        setOptionLoadErrors(current => ({
            ...current,
            [key]: false,
        }));

        try {
            const children = await loadGroupOptions(option);

            setLoadedOptions(current => ({
                ...current,
                [key]: children,
            }));
        } catch {
            setOptionLoadErrors(current => ({
                ...current,
                [key]: true,
            }));
        } finally {
            setLoadingOptionKeys(current => ({
                ...current,
                [key]: false,
            }));
        }
    };

    const toggleOptionExpanded = (
        option: SelectChild<T>,
    ) => {
        const key = getOptionKey(option);
        const isExpanded = expandedOptions[key] ?? false;

        setExpandedOptions(current => ({
            ...current,
            [key]: !isExpanded,
        }));

        if (!isExpanded) {
            loadOptionChildren(option);
        }
    };

    const openDropdown = () => {
        setVisible(true);
        loadMissingChildren();
    };

    const handleSelect = (
        option: SelectChild<T> | SelectGroup<T>,
        type: 'parent' | 'child',
    ) => {
        if (option.disabled) return;

        // Parent selection can be disabled independently.
        if (type === 'parent' && !parentClickable) return;

        if (!isControlled) {
            setInternalValue(option.value);
        }

        onChange(option.value, option, type);
        closeDropdown();
    };

    const handleClear = () => {
        if (!isControlled) {
            setInternalValue(null);
        }

        onChange(null, null, null);
        closeDropdown();
    };

    // NEW: Better indentation for deeper nesting.
    const getIndentation = (depth: number) => {
        const padding = Math.min(7 + (depth - 1) * 4, 27);
        return { paddingLeft: padding * 4 };
    };

    // Recursive rendering supports unlimited nested children.
    const renderChildOption = (
        option: SelectChild<T>,
        depth: number,
    ): React.ReactNode => {
        const key = getOptionKey(option);
        const children = getOptionChildren(option);

        const isExpanded =
            search.trim().length > 0 ||
            expandedOptions[key] === true;

        const isLoading = loadingOptionKeys[key] === true;

        const canExpand =
            children.length > 0 ||
            (!!loadGroupOptions &&
                (option.options?.length ?? 0) === 0 &&
                !Object.prototype.hasOwnProperty.call(
                    loadedOptions,
                    key,
                ));

        const isSelected = Object.is(
            selectedValue,
            option.value,
        );

        return (
            <View key={key}>
                <View className="flex-row items-center">
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{
                            selected: isSelected,
                            disabled: !!option.disabled,
                        }}
                        disabled={option.disabled}
                        onPress={() => handleSelect(option, 'child')}
                        style={getIndentation(depth)}
                        className={`min-h-11 flex-1 flex-row items-center justify-between gap-3 rounded-lg py-2.5 pr-3 ${isSelected ? 'bg-red-500' : 'bg-black'
                            } ${option.disabled ? 'opacity-70' : ''
                            }`}
                    >
                        <View className="min-w-0 flex-1">
                            <Text
                                numberOfLines={1}
                                className="text-sm font-medium text-white/80"
                            >
                                {option.label}
                            </Text>

                            {option.description ? (
                                <Text
                                    numberOfLines={1}
                                    className="mt-0.5 text-xs text-gray-400"
                                >
                                    {option.description}
                                </Text>
                            ) : null}
                        </View>

                        {isSelected ? (
                            <Ionicons
                                name="checkmark"
                                size={18}
                                color="#fff"
                            />
                        ) : null}
                    </Pressable>

                    {canExpand ? (
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`${isExpanded ? 'Collapse' : 'Expand'
                                } ${option.label}`}
                            accessibilityState={{
                                expanded: isExpanded,
                            }}
                            onPress={() =>
                                toggleOptionExpanded(option)
                            }
                            hitSlop={8}
                            className="h-11 w-10 items-center justify-center"
                        >
                            {isLoading ? (
                                <Text className="text-xs text-gray-400">
                                    ...
                                </Text>
                            ) : (
                                <Ionicons
                                    name={
                                        isExpanded
                                            ? 'chevron-down'
                                            : 'chevron-forward'
                                    }
                                    size={16}
                                    color="#9CA3AF"
                                />
                            )}
                        </Pressable>
                    ) : null}
                </View>

                {isExpanded && optionLoadErrors[key] ? (
                    <Pressable
                        accessibilityRole="button"
                        onPress={() => loadOptionChildren(option)}
                        className="py-2"
                        style={getIndentation(depth)}
                    >
                        <Text className="text-xs text-red-400">
                            Could not load subcategories. Tap to retry.
                        </Text>
                    </Pressable>
                ) : null}

                {isExpanded
                    ? children.map(child =>
                        renderChildOption(child, depth + 1),
                    )
                    : null}
            </View>
        );
    };

    return (
        <View className={`w-full ${className}`}>
            {label ? (
                <Text className="mb-2 text-sm font-medium text-white/80">
                    {label}
                </Text>
            ) : null}

            {/* Selection trigger */}
            <Pressable
                accessibilityRole="button"
                accessibilityLabel={label || placeholder}
                accessibilityState={{
                    disabled: disabled || loading,
                    expanded: visible,
                }}
                disabled={disabled || loading}
                onPress={openDropdown}
                className={`min-h-12 flex-row items-center justify-between gap-3 rounded-lg border bg-gray ${error ? 'border-red-500' : 'border-white/70'
                    } ${visible ? 'border-primary' : ''} ${disabled || loading ? 'opacity-60' : ''
                    } ${triggerClassName}`}
            >
                <Text
                    numberOfLines={1}
                    className={`min-w-0 flex-1 ${selectedOption
                        ? 'text-white text-md'
                        : 'text-white/70 text-sm'
                        }`}
                >
                    {selectedOption?.option.label ?? placeholder}
                    {required && !selectedValue ? (
                        <Text className="text-red-500"> *</Text>
                    ) : null}
                </Text>

                <View className="flex-row items-center gap-2">
                    {clearable &&
                        selectedOption &&
                        !disabled &&
                        !loading ? (
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Clear selection"
                            onPress={event => {
                                event.stopPropagation();
                                handleClear();
                            }}
                            hitSlop={8}
                            className="rounded p-1"
                        >
                            <Ionicons
                                name="close"
                                size={16}
                                color="#9CA3AF"
                            />
                        </Pressable>
                    ) : null}

                    <Ionicons
                        name="chevron-down"
                        size={18}
                        color="#9CA3AF"
                        style={{
                            transform: [
                                { rotate: visible ? '180deg' : '0deg' },
                            ],
                        }}
                    />
                </View>
            </Pressable>

            {/* Dropdown modal */}

            {/* Bottom popup modal */}
            <Modal
                visible={visible}
                transparent
                animationType="slide"
                statusBarTranslucent
                navigationBarTranslucent
                onRequestClose={closeDropdown}
            >
                <View className="flex-1 justify-end">
                    {/* Backdrop */}
                    <Pressable
                        accessibilityLabel="Close dropdown"
                        onPress={closeDropdown}
                        className="absolute inset-0 bg-black/70"
                    />

                    {/* Bottom popup */}
                    <View
                        className={`w-full max-h-[85%] overflow-hidden rounded-t-3xl border-t border-white/20 bg-black ${dropdownClassName}`}
                    >
                        {/* Drag indicator */}
                        <View className="items-center pt-3 pb-2">
                            <View className="h-1.5 w-12 rounded-full bg-white/30" />
                        </View>

                        {/* Modal header */}
                        <View className="border-b border-white/20 px-4 py-3">
                            <View className="mb-3 flex-row items-center justify-between">
                                <Text className="flex-1 text-lg font-semibold text-white">
                                    {label || placeholder}
                                </Text>

                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityLabel="Close"
                                    onPress={closeDropdown}
                                    hitSlop={10}
                                    className="ml-3 h-9 w-9 items-center justify-center rounded-full bg-white/10"
                                >
                                    <Ionicons
                                        name="close"
                                        size={20}
                                        color="#fff"
                                    />
                                </Pressable>
                            </View>

                            {searchable ? (
                                <View className="flex-row items-center rounded-lg border border-white/30 bg-gray px-3">
                                    <Ionicons
                                        name="search"
                                        size={16}
                                        color="#9CA3AF"
                                    />

                                    <TextInput
                                        value={search}
                                        onChangeText={setSearch}
                                        placeholder={searchPlaceholder}
                                        placeholderTextColor="#9CA3AF"
                                        autoCorrect={false}
                                        className="h-11 flex-1 pl-2 text-sm text-white"
                                        returnKeyType="search"
                                        accessibilityLabel={searchPlaceholder}
                                    />

                                    {search.length > 0 ? (
                                        <Pressable
                                            accessibilityRole="button"
                                            accessibilityLabel="Clear search"
                                            onPress={() => setSearch('')}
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

                        {/* Loading and error states */}
                        {loading || loadingChildren ? (
                            <View className="items-center px-5 py-8">
                                <AppActivityIndicator
                                    visible={true}
                                    size="small"
                                    color="#EF233C"
                                    message={loadingText}
                                    fullScreen={false}
                                />
                            </View>
                        ) : childrenLoadError ? (
                            <View className="items-center px-5 py-8">
                                <Text className="mb-3 text-center text-sm text-red-400">
                                    Could not load items.
                                </Text>

                                <Pressable
                                    accessibilityRole="button"
                                    onPress={loadMissingChildren}
                                    className="rounded-lg border border-white/50 px-4 py-2"
                                >
                                    <Text className="text-sm text-white">
                                        Try again
                                    </Text>
                                </Pressable>
                            </View>
                        ) : (
                            <FlatList
                                data={filteredGroups}
                                keyExtractor={({ group }, index) =>
                                    `${String(group.value)}-${index}`
                                }
                                keyboardShouldPersistTaps="handled"
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={{
                                    paddingBottom: 24,
                                }}
                                ListEmptyComponent={
                                    <View className="items-center px-5 py-8">
                                        <Text className="text-sm text-gray-400">
                                            {emptyMessage}
                                        </Text>
                                    </View>
                                }
                                renderItem={({ item: { group, options }, index }) => {
                                    const isSelected = Object.is(
                                        selectedValue,
                                        group.value,
                                    );

                                    return (
                                        <View
                                            className={`px-2 pt-2 ${index === filteredGroups.length - 1
                                                    ? 'pb-2'
                                                    : ''
                                                }`}
                                        >
                                            {/* Parent group */}
                                            <Pressable
                                                accessibilityRole="button"
                                                accessibilityState={{
                                                    selected: isSelected,
                                                    disabled:
                                                        !!group.disabled || !parentClickable,
                                                }}
                                                disabled={
                                                    !!group.disabled || !parentClickable
                                                }
                                                onPress={() =>
                                                    handleSelect(group, 'parent')
                                                }
                                                className={`min-h-11 flex-row items-center justify-between gap-3 rounded-lg px-3 py-2.5 ${isSelected ? 'bg-red-500' : 'bg-gray-850'
                                                    } ${group.disabled || !parentClickable
                                                        ? 'opacity-70'
                                                        : ''
                                                    }`}
                                            >
                                                <View className="min-w-0 flex-1">
                                                    <Text
                                                        numberOfLines={1}
                                                        className="text-sm font-semibold text-white"
                                                    >
                                                        {group.label}
                                                    </Text>

                                                    {group.description ? (
                                                        <Text
                                                            numberOfLines={1}
                                                            className="mt-0.5 text-xs text-gray-400"
                                                        >
                                                            {group.description}
                                                        </Text>
                                                    ) : null}
                                                </View>

                                                {isSelected ? (
                                                    <Ionicons
                                                        name="checkmark"
                                                        size={18}
                                                        color="#fff"
                                                    />
                                                ) : null}
                                            </Pressable>

                                            {/* Nested children */}
                                            {options.map(option =>
                                                renderChildOption(option, 1),
                                            )}
                                        </View>
                                    );
                                }}
                            />
                        )}
                    </View>
                </View>
            </Modal>

            {/* Helper and error messages */}
            {error || helperText ? (
                <Text
                    accessibilityRole={error ? 'alert' : undefined}
                    className={`mt-1.5 text-xs ${error ? 'text-red-500' : 'text-gray-500'
                        }`}
                >
                    {error || helperText}
                </Text>
            ) : null}
        </View>
    );
}
