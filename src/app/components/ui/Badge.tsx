
import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

export type BadgeVariant =
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'outline'
    | 'neutral';

export type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

interface BadgeProps {
    label: string;
    variant?: BadgeVariant;
    size?: BadgeSize;
    rounded?: boolean;
    dot?: boolean;
    icon?: string;
    iconPosition?: 'left' | 'right';
    className?: string;
    textClassName?: string;
    showDot?: boolean;
}

const variants: Record<BadgeVariant, {
    container: string;
    text: string;
    dot: string;
}> = {
    primary: {
        container: 'bg-indigo-100',
        text: 'text-indigo-700',
        dot: 'bg-indigo-600',
    },
    secondary: {
        container: 'bg-purple-100',
        text: 'text-purple-700',
        dot: 'bg-purple-600',
    },
    success: {
        container: 'bg-emerald-100',
        text: 'text-emerald-700',
        dot: 'bg-emerald-600',
    },
    warning: {
        container: 'bg-amber-100',
        text: 'text-amber-700',
        dot: 'bg-amber-600',
    },
    danger: {
        container: 'bg-red-100',
        text: 'text-red-700',
        dot: 'bg-red-600',
    },
    info: {
        container: 'bg-sky-100',
        text: 'text-sky-700',
        dot: 'bg-sky-600',
    },
    outline: {
        container: 'bg-transparent border border-gray-300',
        text: 'text-gray-700',
        dot: 'bg-gray-500',
    },
    neutral: {
        container: 'bg-gray-100',
        text: 'text-gray-700',
        dot: 'bg-gray-500',
    },
};

const sizes: Record<BadgeSize, {
    container: string;
    text: string;
    icon: number;
    dot: string;
}> = {
    xs: {
        container: 'px-1.5 py-0.5',
        text: 'text-[10px]',
        icon: 10,
        dot: 'w-1 h-1',
    },
    sm: {
        container: 'px-2 py-1',
        text: 'text-xs',
        icon: 12,
        dot: 'w-1.5 h-1.5',
    },
    md: {
        container: 'px-2.5 py-1',
        text: 'text-sm',
        icon: 14,
        dot: 'w-2 h-2',
    },
    lg: {
        container: 'px-3 py-1.5',
        text: 'text-base',
        icon: 16,
        dot: 'w-2 h-2',
    },
};

const Badge: React.FC<BadgeProps> = ({
    label,
    variant = 'neutral',
    size = 'sm',
    rounded = true,
    dot = false,
    icon,
    iconPosition = 'left',
    className = '',
    textClassName = '',
    showDot = false,
}) => {
    const style = variants[variant];
    const dimension = sizes[size];

    const renderIcon = () => {
        if (!icon) return null;

        return (
            <Ionicons
                name={icon}
                size={dimension.icon}
                color="currentColor"
            />
        );
    };

    return (
        <View
            className={`
                flex-row items-center self-start
                ${dimension.container}
                ${className ? className : style.container}
                ${rounded ? 'rounded-full' : 'rounded-md'}
                
            `}
        >
            {showDot && (
                <View
                    className={`${dimension.dot} ${style.dot} rounded-full mr-1.5`}
                />
            )}

            {icon && iconPosition === 'left' && (
                <View className="mr-1">
                    {renderIcon()}
                </View>
            )}

            <Text
                className={`
                    font-semibold
                    ${dimension.text}
                    ${style.text}
                    ${textClassName}
                `}
            >
                {label}
            </Text>

            {icon && iconPosition === 'right' && (
                <View className="ml-1">
                    {renderIcon()}
                </View>
            )}
        </View>
    );
};

export default Badge;
