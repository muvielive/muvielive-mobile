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
import { Category } from '../api/market.types';

export interface CategoryItem {
  id: string;
  name: string;
  type: string;
  image_url?: string | undefined;
  parent_id?: string | undefined;
  listing_count?: number;
  children?: Category[]
}

interface CategoryGridProps {
  categories: CategoryItem[];
  onPress?: (category: CategoryItem) => void;
  imageHeight?: number;
  imageWidth?: number;
  columns?: number;
  isLoading?: boolean;
}

interface CategoryGridItemProps {
  item: CategoryItem;
  onPress?: (category: CategoryItem) => void;
  imageHeight: number;
  imageWidth: number;
  isLoading: boolean;
}

const CategoryGridItem: React.FC<CategoryGridItemProps> = ({
  item,
  onPress,
  imageHeight,
  imageWidth,
  isLoading,
}) => {
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const hasImage = Boolean(item.image_url);

  return (
    <Pressable
      onPress={() => onPress?.(item)}
      disabled={!onPress}
      className="flex-1 items-center mb-6"
    >
      <View
        style={{
          width: imageWidth,
          height: imageHeight,
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <Image
          source={{ uri: item.image_url }}
          resizeMode="cover"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(true)}
          style={{ width: '100%', height: '100%' }}
        />
        {(isLoading || (hasImage && !imageLoaded)) && (
          <ImageSkeleton
            height={imageHeight}
            containerClass="absolute inset-0"
          />
        )}
      </View>

      <Text
        className="text-white text-sm font-medium text-center mt-2"
        numberOfLines={2}
      >
        {item.name}
      </Text>
    </Pressable>
  );
};

const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  onPress,
  imageHeight = 120,
  imageWidth = 120,
  columns = 3,
  isLoading = false,
}) => {
  const renderItem: ListRenderItem<CategoryItem> = ({ item }) => (
    <View
      key={`${item.id}:${item.image_url ?? ''}`}
      className="flex-1"
      style={{ maxWidth: `${100 / columns}%` }}
    >
      <CategoryGridItem
        item={item}
        onPress={onPress}
        imageHeight={imageHeight}
        imageWidth={imageWidth}
        isLoading={isLoading}
      />
    </View>
  );

  return (
    <FlatList
      data={categories}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      numColumns={columns}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 8 }}
    />
  );
};

export default CategoryGrid;