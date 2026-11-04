import React from 'react';
import {
    Image,
    View,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    Alert,
    ViewStyle
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type {
    AuthStackParamList
} from '../../navigation/type';
import Ionicons from 'react-native-vector-icons/Ionicons';


type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

type TextPosition = "left" | "center" | "right";

interface Props {
    title?: string;
    textPosition?: TextPosition;
}

export function ScreenTopCenter({ title, textPosition='center' }: Props) {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<HomeNavigationProp>();

    return (
        <View
            className="flex-row items-center justify-between mb-4"
            style={{
                paddingTop: insets.top + 16,
                position: 'relative',
            }}
        >
            <TouchableOpacity
                className="absolute left-0 h-12 w-12 items-center justify-center rounded-full bg-neutral-900"
                activeOpacity={0.8}
                onPress={() => navigation.goBack()}
                style={{
                    position: 'absolute',
                    left: 0,
                }}
            >
                <Ionicons name="chevron-back" size={30} color="#fff" />
            </TouchableOpacity>

            <Text
                className="text-white text-2xl font-semibold"
                style={{
                    position: 'absolute',
                    left: textPosition !== 'center' ? 50 : 0,
                    right: textPosition !== 'center' ? 10 : 0,
                    textAlign: textPosition,
                    zIndex: -1,
                }}
            >
                {title}
            </Text>
        </View>
    )
}