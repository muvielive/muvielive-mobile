
import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';

interface PaginationProps {
    page: number;
    totalPages: number;
    totalItems?: number;
    pageSize?: number;
    isFetching?: boolean;
    onPrevious: () => void;
    onNext: () => void;
    className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
    page,
    totalPages,
    totalItems,
    pageSize,
    isFetching = false,
    onPrevious,
    onNext,
    className = '',
}) => {
    const safeTotalPages = Math.max(totalPages || 1, 1);

    const isFirstPage = page <= 1;
    const isLastPage = page >= safeTotalPages;

    const previousDisabled = isFirstPage || isFetching;
    const nextDisabled = isLastPage || isFetching;

    // Hide pagination when there is only one page.
    if (
        totalItems !== undefined &&
        pageSize !== undefined &&
        totalItems <= pageSize
    ) {
        return null;
    }

    if (safeTotalPages <= 1) {
        return null;
    }

    return (
        <View
            className={`flex-row items-center justify-between px-3 py-5 mb-6 ${className}`}
        >
            {/* Previous */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onPrevious}
                disabled={previousDisabled}
                className={`flex-row items-center px-4 py-3 rounded-xl ${previousDisabled
                        ? 'bg-neutral-900'
                        : 'bg-neutral-800'
                    }`}
            >
                <Ionicons
                    name="chevron-back"
                    size={18}
                    color={previousDisabled ? '#525252' : '#fff'}
                />

                <Text
                    className={`font-medium ml-1 ${previousDisabled
                            ? 'text-neutral-600'
                            : 'text-white'
                        }`}
                >
                    Previous
                </Text>
            </TouchableOpacity>

            {/* Page information */}
            <View className="items-center justify-center">
                <View className="flex-row items-center">
                    {isFetching && (
                        <ActivityIndicator
                            size="small"
                            color="#A3A3A3"
                            style={{ marginRight: 6 }}
                        />
                    )}

                    <Text className="text-white font-semibold text-sm">
                        {page} / {safeTotalPages}
                    </Text>
                </View>

                <Text className="text-neutral-500 text-xs mt-1">
                    Page
                </Text>
            </View>

            {/* Next */}
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={onNext}
                disabled={nextDisabled}
                className={`flex-row items-center px-4 py-3 rounded-xl ${nextDisabled
                        ? 'bg-neutral-900'
                        : 'bg-neutral-800'
                    }`}
            >
                <Text
                    className={`font-medium mr-1 ${nextDisabled
                            ? 'text-neutral-600'
                            : 'text-white'
                        }`}
                >
                    Next
                </Text>

                <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={nextDisabled ? '#525252' : '#fff'}
                />
            </TouchableOpacity>
        </View>
    );
};

export default Pagination;
