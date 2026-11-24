
import React, { useState } from 'react';

import { View } from 'react-native';

import {
    SkeletonImage
} from './Skeleton';

interface ImageSkeletonProps {
    containerClass?: string;
    height?: number;
    width?: string;
}

export function ImageSkeleton({
    containerClass='',
    height = 100,
    width = 'w-full'
}: ImageSkeletonProps) {

    return (
        <View
            className={`flex-1 ${containerClass}`}
        >
            <View className={width}>
                <SkeletonImage
                    height={height}
                    radius={12}
                />
            </View>

        </View>
    );
}
