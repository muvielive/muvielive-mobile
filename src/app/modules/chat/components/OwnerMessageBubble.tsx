import React, { type ReactNode } from 'react';
import {
    TouchableOpacity,
    View,
    type StyleProp,
    type ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
    children: ReactNode;
    onLongPress?: () => void;
    delayLongPress?: number;
    style?: StyleProp<ViewStyle>;
}

const OwnerMessageBubble: React.FC<Props> = ({
    children,
    onLongPress,
    delayLongPress = 350,
    style,
}) => {
    return (
        <View style={[{ position: 'relative' }, style]}>
            {/* Top-right bubble tail */}
            <View
                style={{
                    position: 'absolute',
                    top: 0,
                    right: -12,
                    width: 0,
                    height: 0,
                    borderTopWidth: 0,
                    borderBottomWidth: 17,
                    borderLeftWidth: 21,
                    borderBottomColor: 'transparent',
                    borderLeftColor: '#F32636',
                    zIndex: 2,
                }}
            />

            <TouchableOpacity
                activeOpacity={0.95}
                onLongPress={onLongPress}
                delayLongPress={delayLongPress}
                style={{ overflow: 'hidden', borderRadius: 18, borderTopRightRadius: 5 }}
            >
                <LinearGradient
                    colors={['#FF323E', '#DD171E']}
                    locations={[0.5, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                    style={{
                        paddingHorizontal: 13,
                        paddingVertical: 9,
                        borderRadius: 18,
                        borderTopRightRadius: 5,
                    }}
                >
                    {children}
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );
};

export default OwnerMessageBubble;