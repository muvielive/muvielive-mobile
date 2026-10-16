import React from 'react';
import {
    Image,
    View,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    Alert
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type {
    AuthStackParamList,
    UserStackParamList,
} from '../../navigation/type';
import Ionicons from 'react-native-vector-icons/Ionicons';


type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

interface Props {
    title: string;
}

export function ScreenTopCenter({ title }: Props) {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<HomeNavigationProp>();

    return (
        <View className="flex-row items-center justify-center mt-15">
            <TouchableOpacity
                onPress={() => navigation.goBack()}
                className="absolute left-0 h-12 w-12 items-center justify-center rounded-full bg-neutral-900"
                activeOpacity={0.8}
            >
                <Ionicons
                    name="chevron-back"
                    size={32}
                    color="#FFFFFF"
                />
            </TouchableOpacity>

            <Text className="text-3xl font-bold text-white">
                {title}
            </Text>
        </View>
    )
}