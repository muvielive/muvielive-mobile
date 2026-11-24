
import React from 'react';

import { View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {
    Skeleton,
    SkeletonCircle,
} from './Skeleton';

interface CategorySkeletonProps {
    count?: number;
    imageSize?: number;
}

export function SubCategorySkeleton({
    count = 6,
    imageSize = 65,
}: CategorySkeletonProps) {

    return (
        <View className="w-full">
            {Array.from({ length: count }).map((_, index) => (
                <View
                    key={index}
                    className="flex-row items-center py-3"
                >
                    {/* Category Image */}
                    <Skeleton
                        width={imageSize}
                        height={imageSize}
                        radius={10}
                    />

                    {/* Category Name and Subcategory Count */}
                    <View className="flex-1 ml-4 gap-3">

                        <Skeleton
                            width="65%"
                            height={15}
                            radius={5}
                        />

                        <Skeleton
                            width="38%"
                            height={11}
                            radius={5}
                        />

                    </View>

                    {/* Right Chevron */}
                    <View className="w-9 items-end justify-center">
                        <Ionicons
                            name="chevron-forward"
                            size={23}
                            color="#404040"
                        />
                    </View>

                </View>
            ))}
        </View>
    );
}
