import { View, Text } from "react-native";

export function TestScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-black">
      <View className="h-40 w-40 items-center justify-center rounded-xl bg-red-500">
        <Text className="text-xl font-bold text-white">
          NativeWind
        </Text>
      </View>
    </View>
  );
}