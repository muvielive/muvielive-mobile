
import React from 'react';
import { View } from 'react-native';

import {
    Skeleton,
    SkeletonCircle,
    SkeletonText,
    SkeletonButton,
} from './Skeleton';

export function ProfileSkeleton() {
    return (
        <View className="flex-1 bg-black px-5 pt-5">

            <View className="flex-row items-center gap-4">
                <SkeletonCircle size={75} />

                <View className="flex-1 gap-3">
                    <Skeleton width="60%" height={18} />
                    <Skeleton width="40%" height={12} />
                </View>
            </View>

            <View className="mt-8 gap-5">
                <Skeleton width="45%" height={20} />

                <SkeletonText
                    lines={3}
                    height={13}
                    spacing={12}
                />

                <SkeletonButton height={52} />

                <Skeleton width="50%" height={20} />

                <View className="flex-row gap-3">
                    <Skeleton width="48%" height={100} />
                    <Skeleton width="48%" height={100} />
                </View>
            </View>

        </View>
    );
}
