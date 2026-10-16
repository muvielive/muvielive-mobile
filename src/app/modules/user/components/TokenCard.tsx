import React from 'react';

import {
  View,
  Image,
  Text,
  Alert,
} from 'react-native';

import TokenIcon from '../../../../../assets/icons/token.png';
import { Credit } from '../api/credit.types';
import { formatMoney } from '../../../lib/utils';

interface Props {
  token: Credit;
}

export function TokenCard({ token }: Props) {
  const ngn = "NGN";
  const usd = "USD";

  return (
    <View className="gap-1 border border-slate-600 px-5 py-4 rounded-2xl mx-0.5">
      <View className="flex-row items-center gap-2">
        <Image source={TokenIcon} className="h-8 w-8" />
        <Text className="text-2xl font-bold text-white">
          {token.credit_value}
        </Text>
      </View>
      <View>
        <Text className="text-[14px] font-bold text-slate-400">
          {formatMoney(parseFloat(token.ngn_amount), ngn, "en-NG")}
        </Text>
      </View>
    </View>
  );
}