
import React, { useEffect, useRef } from 'react';

import {
    Animated,
    View,
    ViewStyle,
    StyleProp,
} from 'react-native';

interface SkeletonProps {
    width?: number | `${number}%`;
    height?: number;
    radius?: number;
    className?: string;
    style?: StyleProp<ViewStyle>;
    duration?: number;
    delay?: number;
    animated?: boolean;
    backgroundColor?: string;
}

export function Skeleton({
    width = '100%',
    height = 16,
    radius = 8,
    className = '',
    style,
    duration = 900,
    delay = 0,
    animated = true,
    backgroundColor = '#262626',
}: SkeletonProps) {

    const opacity = useRef(new Animated.Value(0.45)).current;

    useEffect(() => {
        if (!animated) {
            return;
        }

        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.9,
                    duration,
                    delay,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.45,
                    duration,
                    useNativeDriver: true,
                }),
            ])
        );

        animation.start();

        return () => {
            animation.stop();
        };
    }, [opacity, duration, delay, animated]);

    return (
        <Animated.View
            accessible={false}
            className={className}
            style={[
                {
                    width,
                    height,
                    borderRadius: radius,
                    backgroundColor,
                    opacity: animated ? opacity : 0.7,
                },
                style,
            ]}
        />
    );
}

// Circular skeleton
export function SkeletonCircle({
    size = 48,
    ...props
}: Omit<SkeletonProps, 'width' | 'height' | 'radius'> & {
    size?: number;
}) {
    return (
        <Skeleton
            {...props}
            width={size}
            height={size}
            radius={size / 2}
        />
    );
}

// Text skeleton
interface SkeletonTextProps {
    lines?: number;
    height?: number;
    spacing?: number;
    lastLineWidth?: `${number}%`;
    className?: string;
}

export function SkeletonText({
    lines = 2,
    height = 12,
    spacing = 10,
    lastLineWidth = '65%',
    className = '',
}: SkeletonTextProps) {

    return (
        <View className={`w-full ${className}`} style={{ gap: spacing }}>
            {Array.from({ length: lines }).map((_, index) => (
                <Skeleton
                    key={index}
                    width={
                        index === lines - 1 && lines > 1
                            ? lastLineWidth
                            : '100%'
                    }
                    height={height}
                    radius={5}
                    delay={index * 100}
                />
            ))}
        </View>
    );
}

// Image placeholder
export function SkeletonImage({
    height = 180,
    radius = 12,
    ...props
}: Omit<SkeletonProps, 'height' | 'radius'> & {
    height?: number;
    radius?: number;
}) {
    return (
        <Skeleton
            {...props}
            width="100%"
            height={height}
            radius={radius}
        />
    );
}

// Button placeholder
export function SkeletonButton({
    height = 50,
    ...props
}: Omit<SkeletonProps, 'height'> & {
    height?: number;
}) {
    return (
        <Skeleton
            {...props}
            width="100%"
            height={height}
            radius={12}
        />
    );
}
