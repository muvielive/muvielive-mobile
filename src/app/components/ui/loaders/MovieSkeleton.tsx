
import React from 'react';

import {
    View,
    ScrollView,
} from 'react-native';

import {
    Skeleton,
    SkeletonImage,
} from './Skeleton';

// Horizontal movie skeleton
interface HorizontalMovieSkeletonProps {
    count?: number;
    posterWidth?: number;
    posterHeight?: number;
    showTitle?: boolean;
}

export function HorizontalMovieSkeleton({
    count = 5,
    posterWidth = 135,
    posterHeight = 190,
    showTitle = true,
}: HorizontalMovieSkeletonProps) {

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
                paddingHorizontal: 10,
                gap: 12,
            }}
        >
            {Array.from({ length: count }).map((_, index) => (
                <View
                    key={index}
                    style={{ width: posterWidth }}
                >
                    {/* Movie Poster */}
                    <SkeletonImage
                        height={posterHeight}
                        radius={20}
                    />

                    {/* Movie Title */}
                    {showTitle && (
                        <View className="mt-3 gap-2">
                            <Skeleton
                                width="90%"
                                height={13}
                            />

                        <Skeleton
                            width="60%"
                            height={11}
                        />
                    </View>
                    )}
                </View>
            ))}
        </ScrollView>
    );
}


// Two-column movie grid skeleton
interface MovieGridSkeletonProps {
    count?: number;
    posterHeight?: number;
    showTitle?: boolean;
}

export function MovieGridSkeleton({
    count = 6,
    posterHeight = 210,
    showTitle = true,
}: MovieGridSkeletonProps) {

    return (
        <View className="flex-row flex-wrap justify-between">
            {Array.from({ length: count }).map((_, index) => (
                <View
                    key={index}
                    className="w-[48%] mb-5"
                >
                    {/* Movie Poster */}
                    <SkeletonImage
                        height={posterHeight}
                        radius={12}
                    />
                    {showTitle && (
                    <View className="mt-3 gap-2">
                        <Skeleton
                            width="95%"
                            height={14}
                        />

                        <Skeleton
                            width="65%"
                            height={12}
                        />

                        <View className="flex-row items-center gap-2 mt-1">
                            <Skeleton
                                width={35}
                                height={11}
                            />

                            <Skeleton
                                width={45}
                                height={11}
                            />
                        </View>
                    </View>
                    )}
                </View>
            ))}
        </View>
    );
}
