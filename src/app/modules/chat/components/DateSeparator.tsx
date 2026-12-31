
import React from 'react';
import { View, Text } from 'react-native';
import { checkDateTime, formatDynamicDate, isToday } from '../../../lib/utils';

interface Props {
  date: string;
}

const DateSeparator: React.FC<Props> = ({ date }) => {
  return (
    <View className="items-center my-4">
      <Text className="text-white/65 text-sm font-medium">
        {isToday(date) ?
          'Today' :
          formatDynamicDate(date, "long")
        }
      </Text>
    </View>
  );
};

export default DateSeparator;
