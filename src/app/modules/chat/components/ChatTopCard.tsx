import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Chat } from '../api/chat.types';
import { formatMoney, getCurrency } from '../../../lib/utils';
import GradientButton from '../../../components/ui/GradientButton';

type Auth = {
  id: string;
};

type ChatTopCardProps = {
  chat: Chat;
  auth: Auth;
  visible?: boolean;

  onSeeDetails?: () => void;
  onMoreOptions?: () => void;
  onUseLogistics?: () => void;
  onErrandRunner?: () => void;
  onViewBuyer?: () => void;
  onRequestRatings?: () => void;
};

const ChatTopCard: React.FC<ChatTopCardProps> = ({
  chat,
  auth,
  visible,
  onSeeDetails,
  onMoreOptions,
  onUseLogistics,
  onErrandRunner,
  onViewBuyer,
  onRequestRatings,
}) => {
  if (chat.type !== 'market') {
    return null;
  }

  const isBuyer = chat?.listing?.user_id !== auth.id;

  const item = chat.listing;
  const currency = getCurrency('value', item?.currency)

  // const price = listing?.price !== undefined
  //   ? `${listing.currency || 'NGN'}${Number(listing.price).toLocaleString()}`
  //   : '';
  const price = formatMoney(Number(item?.price ?? item?.price_from), item?.currency, currency?.locale)

  const listingTitle = item?.name;

  const ActionButton = ({
    title,
    onPress,
    primary = false,
    width = "w-1/2",
    visible= false
  }: {
    title: string;
    onPress?: () => void;
    primary?: boolean;
    width?: string;
    visible?: boolean
  }) => {
    return (
    primary || visible ?
      <View className={width}>
          <GradientButton
            title={title}
            onPress={onPress ? onPress : () => {}}
            className="w-full rounded-lg"
            textClassName="text-md"
            size="sm"
          /> 
      </View>
      :

      <TouchableOpacity
        activeOpacity={0.75}
        onPress={onPress}
        className="flex-1 h-11 rounded-lg items-center justify-center px-2 bg-white/20"
      >
        <Text className="text-white text-center text-md font-medium">
          {title}
        </Text>
      </TouchableOpacity>
  )};

  return (
    <View className="mx-3 mt-3 mb-2 bg-[#1D1D1F] rounded-2xl p-3">

      {/* Listing information */}
      <View className="flex-row items-center">

        <View className="w-12 h-12 rounded-full bg-primary items-center justify-center">
          <Ionicons
            name="cart"
            size={28}
            color="#FFFFFF"
          />
        </View>

        <View className="flex-1 ml-2">
          <Text className="text-white text-[16px] font-medium">
            {price}
            {price && listingTitle ? ' - ' : ''}
            {listingTitle}
          </Text>
        </View>

      </View>

      {/* Buyer actions */}
      {isBuyer ? (
        <View className="mt-3 gap-2">

          <View className="flex-row gap-3">
            <ActionButton
              title="See Details"
              onPress={onSeeDetails}
            />

            <ActionButton
              title="More Options"
              onPress={onMoreOptions}
              visible={visible}
            />
          </View>

          <View className="flex-row gap-3">
            <ActionButton
              title="Use Logistics"
              onPress={onUseLogistics}
            />

            <ActionButton
              title="Errand Runner"
              onPress={onErrandRunner}
            />
          </View>

        </View>
      ) : (

        /* Seller actions */
        <View className="flex-row gap-2 mt-3">

          <ActionButton
            title="View Buyer"
            onPress={onViewBuyer}
          />

          <ActionButton
            title="Request Ratings"
            onPress={onRequestRatings}
            primary
            width="w-1/3"
          />

          <ActionButton
            title="More Options"
            onPress={onMoreOptions}
          />

        </View>
      )}

    </View>
  );
};

export default ChatTopCard;