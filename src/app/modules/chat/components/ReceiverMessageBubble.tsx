import React, { type ReactNode } from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

interface Props {
  children: ReactNode;
  senderName?: string;
  onLongPress?: () => void;
  delayLongPress?: number;
  style?: StyleProp<ViewStyle>;
}

const ReceiverMessageBubble: React.FC<Props> = ({
  children,
  senderName,
  onLongPress,
  delayLongPress = 350,
  style,
}) => {
  return (
    <View style={[{ position: 'relative', paddingTop: senderName ? 9 : 0 }, style]}>
      {senderName ? (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'nowrap',
            position: 'absolute',
            top: 10,
            left: 0,
            zIndex: 2,
            minWidth: 100,
            backgroundColor: '#F32636',
            paddingHorizontal: 13,
            paddingVertical: 2,
            marginBottom: 3,
            borderTopLeftRadius: 18,
            borderTopRightRadius: 18,
            borderBottomRightRadius: 18,

          }}
        >
          <Text className="text-white text-[13px]" numberOfLines={1}>
            {senderName}
          </Text>
        </View>
      ) : null}
      {/* <View
        style={{
          position: 'absolute',
          top: 9,
          left: -12,
          width: 0,
          height: 0,
          borderTopWidth: 0,
          borderBottomWidth: 17,
          borderRightWidth: 21,
          borderBottomColor: 'transparent',
          borderRightColor: '#383838',
          zIndex: 2,
        }}
      /> */}
      <TouchableOpacity
        activeOpacity={0.95}
        onLongPress={onLongPress}
        delayLongPress={delayLongPress}
        style={{
          minWidth: 150,
          overflow: 'hidden',
          backgroundColor: '#383838',
          borderRadius: 18,
          // borderTopLeftRadius: 5,
          paddingHorizontal: 13,
          paddingTop: 22,
          paddingBottom: 9,
        }}
      >
        {children}
      </TouchableOpacity>
    </View>
  );
};

export default ReceiverMessageBubble;