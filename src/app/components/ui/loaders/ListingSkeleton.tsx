
import React from 'react';

import { View } from 'react-native';

import {
    Skeleton,
    SkeletonImage,
    SkeletonText,
} from './Skeleton';

interface ListingSkeletonProps {
    count?: number;
    horizontal?: boolean;
}

export function ListingSkeleton({
    count = 4,
    horizontal = false,
}: ListingSkeletonProps) {

    return (
        <View className={horizontal ? 'gap-4' : 'flex-row flex-wrap gap-3'}>
            {Array.from({ length: count }).map((_, index) => (
                <View
                    key={index}
                    className={
                        horizontal
                            ? 'w-full flex-row gap-3'
                            : 'w-[48%] mb-3'
                    }
                >
                    <View className={horizontal ? 'w-24' : 'w-full'}>
                        <SkeletonImage
                            height={horizontal ? 100 : 160}
                            radius={12}
                        />
                    </View>

                    <View className="flex-1 justify-center gap-3">
                        <SkeletonText
                            lines={2}
                            height={13}
                            spacing={8}
                        />

                        <Skeleton
                            width="55%"
                            height={17}
                            radius={5}
                        />

                        <Skeleton
                            width="35%"
                            height={11}
                        />
                    </View>
                </View>
            ))}
        </View>
    );
}
