import React from 'react';

import {
    View,
    Image,
    Text,
    Alert,
    ImageSource,
    type ViewStyle,
    type TextStyle,
    Pressable,
} from 'react-native';

type CardSize = 'sm' | 'md' | 'lg' | 'xl';
interface Props {
    title: string;
    subtitle?: string;
    onPress?: () => void;
    size?: CardSize;
    icon?: string;
    image?: ImageSource;
    value?: number;
    height?: number;
    style?: ViewStyle;
    textStyle?: TextStyle;
    className?: string;
    textClassName?: string;
}

const SIZE_STYLES: Record<
    CardSize,
    { height: number; textClass: string }
> = {
    sm: {
        height: 80,
        textClass: 'text-sm',
    },
    md: {
        height: 100,
        textClass: 'text-base',
    },
    lg: {
        height: 150,
        textClass: 'text-lg',
    },
    xl: {
        height: 200,
        textClass: 'text-xl'
    }
};

export function StatsCard({ title, subtitle, onPress, icon, image, value, className = '', size = 'md', height, style }: Props) {
    const sizeConfig = SIZE_STYLES[size];
    const cardHeight = height ?? sizeConfig.height;
    return (
        <Pressable
            style={[
                { height: cardHeight },
                style,
            ]}
            className={`bg-[#1C1C1E] gap-1 border border-2 border-white/50 px-5 py-4 rounded-2xl mx-0.5 ${className}`}
            onPress={onPress}
        >
            <View className="flex-row items-right justify-end gap-2">
                <Text className="text-2xl font-bold text-white">
                    {value}
                </Text>
                <Image source={image} className="h-8 w-8" />
            </View>
            <View>
                <Text className="text-white font-bold" >{title}</Text>
                {subtitle &&
                    <Text className="text-[13px] text-white/50">
                        {subtitle}
                    </Text>
                }
            </View>
        </Pressable>
    );
}