import React from 'react';
import { View, Text } from 'react-native';

export interface StatisticsData {
  label: string;
  value: number;
  highlighted?: boolean;
}

interface StatisticsChartProps {
  title?: string;
  subtitle?: string;
  revenue?: string;
  data?: StatisticsData[];
}

const DEFAULT_DATA: StatisticsData[] = [
  { label: 'Mon', value: 45, highlighted: true },
  { label: 'Tue', value: 60, highlighted: true },
  { label: 'Wed', value: 80, highlighted: true },
  { label: 'Thur', value: 60 },
  { label: 'Fri', value: 80 },
  { label: 'Sat', value: 110 },
  { label: 'Sun', value: 80 },
];

const ChartCard: React.FC<
  StatisticsChartProps
> = ({
  title = 'Seller Statistics',
  subtitle = 'Your total revenue increased by 12% this month',
  revenue = '₦ 572,000',
  data = DEFAULT_DATA,
}) => {
  const maxValue = Math.max(...data.map(item => item.value), 1);

  return (
    <View className="w-full rounded-[24px] border border-white bg-[#1C1C1E] p-4">

      {/* Header */}
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text className="text-white text-[20px] font-medium">
            {title}
          </Text>

          <Text className="text-white text-[13px] mt-1">
            {subtitle}
          </Text>
        </View>

        {/* Revenue */}
        <View className="rounded-full bg-[#F5F5F5] px-3 py-1.5">
          <Text className="text-black text-[14px] font-semibold">
            {revenue}
          </Text>
        </View>
      </View>

      {/* Chart */}
      <View className="flex-row items-end justify-between mt-8 px-2">

        {data.map((item, index) => {
          const isHighlighted = !!item.highlighted;

          const barHeight = Math.max(
            (item.value / maxValue) * 110,
            4,
          );

          return (
            <View
              key={`${item.label}-${index}`}
              className="flex-1 items-center"
            >
              {/* Bar */}
              <View
                className={`w-[17px] rounded-full ${
                  isHighlighted ? 'bg-[#FF303F]' : 'bg-[#F5F5F5]'
                }`}
                style={{ height: barHeight }}
              />

              {/* Indicator */}
              <View
                className={`w-[12px] h-[12px] rounded-full mt-3 ${
                  isHighlighted ? 'bg-white' : 'bg-[#FF303F]'
                }`}
              />

              {/* Day */}
              <Text className="text-white text-[12px] mt-2">
                {item.label}
              </Text>
            </View>
          );
        })}

      </View>
    </View>
  );
};

export default ChartCard;