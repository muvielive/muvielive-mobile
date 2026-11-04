import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    Pressable,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type {
    AuthStackParamList
} from '../../navigation/type';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Share from '../../../../assets/icons/share.png';


type HomeNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

type TitlePosition = "left" | "center" | "right";

interface Props {
    title?: string;
    titlePosition?: TitlePosition;
    rightIcon1?: string;
    rightIcon2?: string;
    showShare?: boolean;
    icon1Click?: () => void;
    icon2Click?: () => void;
    icon1Color?: string;
    icon2Color?: string;
}

export function TopScreen({ title, titlePosition = 'left', rightIcon1, rightIcon2, showShare = false, icon1Click, icon2Click, icon1Color="#fff", icon2Color="#fff" }: Props) {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<HomeNavigationProp>();

    return (
        <View
            className="flex-row items-center justify-between mb-4"
            style={{
                paddingTop: insets.top,
            }}
        >
            <View className="relative flex-row items-center justify-start gap-2">
                <TouchableOpacity
                    className="h-12 w-12 items-center justify-center"
                    activeOpacity={0.8}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="chevron-back" size={30} color="#fff" />
                </TouchableOpacity>

                <Text className="text-white text-2xl font-semibold">
                    {title}
                </Text>
            </View>
            <View
                className="flex-row items-center justify-center gap-4"
            >
                {rightIcon1 &&
                    <Pressable
                        onPress={icon1Click}
                    >
                        <Ionicons name={rightIcon1} size={24} color={icon1Color} />
                    </Pressable>
                }
                {rightIcon2 &&
                    <Pressable
                        onPress={icon2Click}
                    >
                        <Ionicons name={rightIcon2} size={24} color={icon2Color} />
                    </Pressable>
                }
               
            </View>
        </View>
    )
}