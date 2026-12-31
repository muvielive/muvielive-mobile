import React from 'react';

import {
    View,
    Image,
    Text,
    Alert,
    ImageSource,
    Pressable,
    type ViewStyle,
    type TextStyle,
} from 'react-native';

import TokenIcon from '../../../../../assets/icons/token.png';
import LinearGradient from 'react-native-linear-gradient';

const DEFAULT_COLORS = ['#DD171E', '#FF323E'];
type CardSize = 'sm' | 'md' | 'lg' | 'xl';

interface Props {
    title: string;
    subtitle?: string;
    colors?: string[];
    size?: CardSize;
    onPress?: () => void;
    icon?: string;
    image?: ImageSource;
    value?: number;
    className?: string;
    textClassName?: string;
    height?: number;
    style?: ViewStyle;
    textStyle?: TextStyle;
    start?: { x: number; y: number };
    end?: { x: number; y: number };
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

export function GradStatsCard({
    title,
    subtitle,
    colors = DEFAULT_COLORS,
    size = 'sm',
    onPress,
    textClassName = '',
    height,
    style,
    textStyle,
    icon,
    image,
    value,
    className = '',
    start = { x: 0, y: 0 },
    end = { x: 1, y: 0 }
}: Props) {

    const sizeConfig = SIZE_STYLES[size];
    const cardHeight = height ?? sizeConfig.height;

    return (
        <Pressable
            style={[
                { height: cardHeight },
                style,
            ]}
            className={`rounded-2xl mx-0.5 ${className}`}
            onPress={onPress}
        >
            <LinearGradient
                colors={colors}
                start={start}
                end={end}
                style={{
                    flex: 1,
                    borderRadius: 15,
                    padding: 12
                }}
            >
                <View className="flex-row items-right justify-end gap-2 mb-1">
                    <Text className="text-2xl font-bold text-white">
                        {value}
                    </Text>
                    <Image source={image} className="h-8 w-8" />
                </View>
                <View>
                    <Text className="text-white font-bold" >{title}</Text>
                    {subtitle &&
                        <Text className="text-[13px] text-white/90">
                            {subtitle}
                        </Text>
                    }
                </View>
            </LinearGradient>
        </Pressable>
    );
}