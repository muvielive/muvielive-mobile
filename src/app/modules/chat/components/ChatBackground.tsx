
import React from 'react';
import {
  ImageBackground,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const ChatBackground: React.FC<Props> = ({
  children,
  style,
}) => {
  return (
    <ImageBackground
      source={require('../../../../../assets/images/chat-background.png')}
      resizeMode="repeat"
      style={[{ flex: 1, backgroundColor: '#0B0B0B' }, style]}
    >
      <View className="flex-1 bg-black/10">
        {children}
      </View>
    </ImageBackground>
  );
};

export default ChatBackground;
