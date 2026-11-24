
import React from 'react';

import { View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import {
    Skeleton,
    SkeletonCircle,
} from './Skeleton';

interface SellerListingSkeletonProps {
    count?: number;
    imageSize?: number;
}

export function SellerListingSkeleton({
    count = 6,
    imageSize = 65,
}: SellerListingSkeletonProps) {

    return (
        <View className="w-full">
            {Array.from({ length: count }).map((_, index) => (
                <View
                    key={index}
                    className="flex-row items-center py-3"
                >
                    {/* SellerListing Image */}
                    <Skeleton
                        width={imageSize}
                        height={imageSize}
                        radius={10}
                    />

                    <View className="flex-1 -mt-1">
                        <View className="flex-row items-center justify-between">
                            <View className="flex-1 ml-4 gap-3">

                                <Skeleton
                                    width="95%"
                                    height={20}
                                    radius={5}
                                />
                                <View className="w-[75%] flex-row items-center justify-start gap-4">
                                    <Skeleton
                                        width="45%"
                                        height={11}
                                        radius={5}
                                    />
                                    <Skeleton
                                        width="25%"
                                        height={11}
                                        radius={5}
                                    />
                                    <Skeleton
                                        width="30%"
                                        height={11}
                                        radius={5}
                                    />
                                </View>

                            </View>

                            {/* Right Chevron */}
                            <View className="w-9 items-end justify-center">
                                <Ionicons
                                    name="ellipsis-horizontal"
                                    size={28}
                                    color="#404040"
                                />
                            </View>
                        </View>
                        <View className="flex-row items-center gap-6 mt-4 px-3 mr-4">
                            <Skeleton
                                width="44%"
                                height={35}
                                radius={5}
                            />
                            <Skeleton
                                width="44%"
                                height={35}
                                radius={5}
                            />
                        </View>
                    </View>
                </View>
            ))}
        </View>
    );
}
