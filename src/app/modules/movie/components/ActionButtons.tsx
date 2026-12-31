import React from 'react';

import {
  View,
  TouchableOpacity,
  Text,
} from 'react-native';
import Ionicons from
  'react-native-vector-icons/Ionicons';
import type { Movie } from '../api/movie.types';
import { useAddCart } from '../hooks';
import { useToast } from '../../../components/ui/ToastProvider';
import { getApiErrorMessage } from '../../../lib/utils';

interface Props {
  movie: Movie;
}

export function ActionButtons({ movie }: Props) {
  const addCart = useAddCart(movie.id);
  const toast = useToast();

  const handleAddToCart = async () => {
    try {
      await addCart.mutateAsync(); 
      toast.success('Added to cart');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not add to cart'));
    }
  };

  return (
    <View
      className="mt-5 flex-row items-center justify-center gap-6">
      <ActionItem
        icon={addCart.isSuccess ? 'cart' : 'cart-outline'}
        label={
          addCart.isPending
            ? 'Adding...'
            : addCart.isSuccess
              ? 'Added to Cart'
              : 'Add to Cart'
        }
        onPress={handleAddToCart}
        disabled={addCart.isPending || addCart.isSuccess}
      />

      <ActionItem
        icon="share-social-outline"
        label="Share"
      />
    </View>
  );
}

interface ActionItemProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress?: () => void;
  disabled?: boolean;
}

function ActionItem({
  icon,
  label,
  onPress,
  disabled = false,
}: ActionItemProps) {
  return (
    <TouchableOpacity
      className="items-center py-4 mx-1"
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Ionicons
        name={icon}
        size={24}
        color={disabled ? '#9ca3af' : '#fff'}
      />

      <Text
        className="
          mt-2
          text-lg
          text-white
        "
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}