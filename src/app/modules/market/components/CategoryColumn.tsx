
import Ionicons from 'react-native-vector-icons/Ionicons';
import React from 'react';
import {
    View,
    Text,
    Image,
    Pressable,
} from 'react-native';
import { ImageSkeleton } from '../../../components/ui/loaders';

export interface CategoryItem {
    id: string;
    name: string;
    type: string;
    image_url?: string | undefined;
    parent_id?: string | undefined;
    listing_count?: number;
    children?: CategoryItem[];
}

interface CategoryColumnProps {
    categories: CategoryItem[];
    onPress?: (category: CategoryItem) => void;
    imageHeight?: number;
    imageWidth?: number;
    columns?: number;
    checkChildren?: boolean;
    allowAll?: boolean;
}

interface CategoryColumnItemProps {
    item: CategoryItem;
    onPress?: (category: CategoryItem) => void;
    imageHeight: number;
    imageWidth: number;
    checkChildren: boolean;
    allowAll: boolean;
}

const CategoryColumnItem: React.FC<CategoryColumnItemProps> = ({
    item,
    onPress,
    imageHeight,
    imageWidth,
    checkChildren,
    allowAll,
}) => {
    const [imageLoaded, setImageLoaded] = React.useState(false);
    const hasImage = Boolean(item.image_url);

    return (
        <Pressable
            onPress={() => onPress?.(item)}
            disabled={!onPress}
            className="flex-row items-center justify-between mb-6"
        >
            <View className="flex-1 flex-row items-center gap-4">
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
                    {hasImage && !imageLoaded && (
                        <ImageSkeleton
                            height={imageHeight}
                            containerClass="absolute inset-0"
                        />
                    )}
                </View>

                <View className="flex-1">
                    <Text
                        className="text-white text-xl font-medium mt-2"
                        numberOfLines={2}
                    >
                        {item.name}
                    </Text>
                    <Text className="text-white/50 text-sm font-medium mt-2">
                        {item.listing_count} items
                    </Text>
                </View>
            </View>
            {!allowAll && checkChildren && item.children && item.children.length > 0 ?
                <Ionicons name="chevron-forward" size={24} color="#fff" />
                :
                allowAll ?
                    <Ionicons name="chevron-forward" size={24} color="#fff" />
                    :
                    null
            }
        </Pressable>
    );
};

const CategoryColumn: React.FC<CategoryColumnProps> = ({
    categories,
    onPress,
    imageHeight = 60,
    imageWidth = 60,
    checkChildren = false,
    allowAll = true
}) => {
    return (
        <View className="pt-2">
            {categories.map((item) => (
                <CategoryColumnItem
                    key={`${item.id}:${item.image_url ?? ''}`}
                    item={item}
                    onPress={onPress}
                    imageHeight={imageHeight}
                    imageWidth={imageWidth}
                    checkChildren={checkChildren}
                    allowAll={allowAll}
                />
            ))}
        </View>
    );
};

export default CategoryColumn;