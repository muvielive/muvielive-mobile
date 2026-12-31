
import React from 'react';

import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  ListRenderItem,
} from 'react-native';
import { ImageSkeleton } from '../../../components/ui/loaders';
import { formatMoney, getCondition, getCurrency, getHoursSince, slugToTitle, subString } from '../../../lib/utils';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserStackParamList } from '../../../navigation/type';
import { Listing } from '../api/market.types';
import { JUSTLISTED_HOURS } from '../../../lib/constants';


type ListingItem = Listing;

interface ListingGridProps {
  listings: ListingItem[];
  columns?: number;
  imageAspectRatio?: number;
  currencySymbol?: string;
  emptyMessage?: string;
  showCondition?: boolean;
  showName?: boolean;
  nameClass?: string;
  priceClass?: string;
  showLocation?: boolean;
  locationClass?: string;
}

interface ListingGridImageProps {
  item: ListingItem;
  imageAspectRatio: number;
  showCondition?: boolean;
}

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

const ListingGridImage: React.FC<ListingGridImageProps> = ({
  item,
  imageAspectRatio,
  showCondition
}) => {
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageHeight, setImageHeight] = React.useState(0);
  const hours = getHoursSince(String(item.created_at));
  const condition = getCondition('value', item.condition);
  const condition_text = condition ? 'text-' + condition.color + '-700' : 'text-green-700';
  const condition_bg = condition ? condition.color === 'red' ? "bg-" + condition.color + "-50" : "bg-" + condition.color + "-100" : 'bg-green-100';
  return (
    <View
      className="w-full relative overflow-hidden rounded-xl bg-neutral-800"
      style={{ aspectRatio: imageAspectRatio }}
      onLayout={({ nativeEvent }) => {
        const height = nativeEvent.layout.height;
        setImageHeight((currentHeight) =>
          currentHeight === height ? currentHeight : height,
        );
      }}
    >
      {item.thumbnail_url ? (
        <Image
          source={{ uri: item.thumbnail_url ?? '' }}
          resizeMode="cover"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
          className="w-full h-full"
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-neutral-500 text-sm">
            No image
          </Text>
        </View>
      )}
      {item.image_url && !imageLoaded && imageHeight > 0 && (
        <ImageSkeleton
          height={imageHeight}
          containerClass="absolute inset-0"
        />
      )}
      {item.is_nearby && (
        <View className="absolute top-3 left-2 bg-red-600 px-2.5 py-1 rounded-lg">
          <Text className="text-white text-xs font-semibold">
            Nearby
          </Text>
        </View>
      )}
      {!item.is_nearby && hours <= JUSTLISTED_HOURS && (
        <View className="absolute top-3 left-2 bg-white px-2.5 py-1 rounded-lg">
          <Text className="text-green-600 text-sm font-medium">
            Just listed
          </Text>
        </View>
      )}
      {!item.is_nearby && hours > JUSTLISTED_HOURS && item.condition && showCondition && (
        <View className="absolute top-3 left-2 bg-white px-2.5 py-1 rounded-lg">
          <Text className={`${condition_text} text-sm font-medium`}>
            {subString(slugToTitle(item.condition))}
          </Text>
        </View>
      )}
    </View>
  );
};

const ListingGrid: React.FC<ListingGridProps> = ({
  listings,
  columns = 2,
  imageAspectRatio = 0.86,
  emptyMessage = 'No listings available',
  showCondition = true,
  showName = true,
  nameClass = "text-white text-xl font-medium mt-1 leading-6",
  priceClass = "text-primary text-lg font-bold",
  showLocation = false,
  locationClass = ''
}) => {
  const navigation = useNavigation<HomeNavigationProp>();
  const renderItem: ListRenderItem<ListingItem> = ({ item }) => {
    const currency = getCurrency('value', item.currency);
    // const condition = getCondition('value', item.condition);
    // const condition_text = condition ? 'text-' + condition.color + '-700' : 'text-green-700';
    // const condition_bg = condition ? condition.color === 'red' ? "bg-" + condition.color + "-50" : "bg-" + condition.color + "-100" : 'bg-green-100';

    return (
      <Pressable
        onPress={() => navigation.navigate('MarketListing', { listing: item })}
        className="flex-1 mb-6"
        style={{ maxWidth: `${100 / columns}%` }}
      >

        {/* Listing Image */}
        <ListingGridImage
          key={`${item.id}:${item.image_url ?? ''}`}
          item={item}
          imageAspectRatio={imageAspectRatio}
        />

        {/* Listing Details */}
        <View className="mt-3">

          <View className={`flex-row items-centers ${showCondition ? 'justify-between' : 'justify-center'}`}>
            <Text
              className={`${priceClass}`}
              numberOfLines={1}
            >
              {formatMoney(Number(item.price ?? item.price_from), item.currency, currency?.locale)}
            </Text>
            {/* {showCondition &&
              <Text
                className={`flex items-center justify-center ${condition_text} text-md ${condition_bg} rounded-lg px-2.5`}
              >
                {subString(slugToTitle(item.condition))}
              </Text>
            } */}
          </View>
          {showName &&
            <Text
              className={`${nameClass}`}
              numberOfLines={2}
            >
              {item.name}
            </Text>
          }
          {showLocation &&
            <Text
              className={`${locationClass}`}
              numberOfLines={1}
            >
              {subString(item.location, 30)}
            </Text>
          }
        </View>
      </Pressable>
    )
  };

  return (
    <FlatList
      data={listings}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={columns}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
      columnWrapperStyle={
        columns > 1
          ? {
            justifyContent: 'space-between',
            gap: 12,
          }
          : undefined
      }
      contentContainerStyle={{
        paddingTop: 8,
        paddingBottom: 8,
      }}
      ListEmptyComponent={
        <View className="py-12 items-center justify-center">
          <Text className="text-neutral-500 text-sm">
            {emptyMessage}
          </Text>
        </View>
      }
    />
  );
};

export default ListingGrid;
