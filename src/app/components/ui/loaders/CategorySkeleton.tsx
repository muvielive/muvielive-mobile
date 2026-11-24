
import React from 'react';

import { View } from 'react-native';

import {
    Skeleton,
    SkeletonImage,
    SkeletonText,
} from './Skeleton';

interface CategorySkeletonProps {
    count?: number;
    horizontal?: boolean;
}

export function CategorySkeleton({
    count = 6,
    horizontal = false,
}: CategorySkeletonProps) {

    return (
        <View className={horizontal ? 'gap-4' : 'flex-row flex-wrap gap-3'}>
            {Array.from({ length: count }).map((_, index) => (
                <View
                    key={index}
                    className={
                        horizontal
                            ? 'w-full flex-row items-center justify-center gap-2'
                            : 'w-[30%] mb-3'
                    }
                >
                    <View className={horizontal ? 'w-24' : 'w-full'}>
                        <SkeletonImage
                            height={horizontal ? 80 : 120}
                            radius={12}
                        />
                    </View>

                    <View className="flex-1 items-center justify-center gap-3 mt-2 mx-2">
                        <SkeletonText
                            lines={1}
                            height={11}
                            spacing={8}
                        />

                        {/* <Skeleton
                            width="55%"
                            height={17}
                            radius={5}
                        /> */}

                        {/* <Skeleton
                            width="35%"
                            height={11}
                        /> */}
                    </View>
                </View>
            ))}
        </View>
    );
}
