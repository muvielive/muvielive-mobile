
import React, { useState } from 'react';

import {
    View,
    Text,
    Image,
    FlatList,
    ListRenderItem,
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';
import { Review } from '../api/market.types';
import { formatDate } from '../../../lib/utils';


interface SellerReviewsProps {
    sellerName: string;
    reviews: Review[];
    onBack?: () => void;
    title?: string;
    subtitle?: string;
    loading?: boolean;
    emptyMessage?: string;
}

interface ReviewCardProps {
    review: Review;
}

const ReviewerAvatar: React.FC<{ uri?: string }> = ({ uri }) => {
    const [hasError, setHasError] = useState(false);

    if (!uri || hasError) {
        return (
            <Ionicons
                name="person"
                size={42}
                color="#A1A1AA"
            />
        );
    }

    return (
        <Image
            source={{ uri }}
            className="w-full h-full"
            resizeMode="cover"
            onError={() => setHasError(true)}
        />
    );
};

const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
    return (
        <View className="bg-[#1C1C1E] rounded-3xl p-4 mb-6">

            {/* Reviewer information */}
            <View className="flex-row items-center">

                {/* Avatar */}
                <View className="w-[76px] h-[76px] rounded-full bg-[#444446] overflow-hidden items-center justify-center">
                    <ReviewerAvatar
                        key={review.reviewer_avatar_url}
                        uri={review.reviewer_avatar_url}
                    />
                </View>

                {/* Name, date and rating */}
                <View className="flex-1 ml-4">

                    <Text
                        className="text-white text-xl font-bold"
                        numberOfLines={1}
                    >
                        {review.reviewer.name}
                    </Text>

                    <Text className="text-[#BDBDBD] text-[16px] mt-0.5">
                        {formatDate(review.created_at, {year: "2-digit", month: "long", day: "numeric" }, false)}
                    </Text>

                    {/* Star rating */}
                    <View className="flex-row items-center mt-1.5">
                        {Array.from({ length: 5 }).map((_, index) => {
                            const filled = index < Number(review.rating);

                            return (
                                <Ionicons
                                    key={index}
                                    name={filled ? 'star' : 'star-outline'}
                                    size={25}
                                    color="#FFB800"
                                    style={{ marginRight: 3 }}
                                />
                            );
                        })}
                    </View>

                </View>
            </View>

            {/* Review comment */}
            <Text className="text-white text-[16px] leading-[23px] mt-5">
                {review.comment}
            </Text>

        </View>
    );
};

const ReviewColumn: React.FC<SellerReviewsProps> = ({
    sellerName,
    reviews,
    onBack,
    title,
    subtitle = 'Buyers review & comments',
    loading = false,
    emptyMessage = 'No reviews available yet.',
}) => {

    const renderReview: ListRenderItem<Review> = ({ item }) => (
        <ReviewCard review={item} />
    );

    return (
        <View className="flex-1 bg-black mt-2">

            {/* Subtitle */}
            <Text className="text-white text-[20px] font-medium px-6 mb-6">
                {subtitle}
            </Text>

            {/* Reviews list */}
            <FlatList
                data={reviews}
                renderItem={renderReview}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: 10,
                    paddingBottom: 30,
                    flexGrow: 1,
                }}
                ListEmptyComponent={
                    <View className="flex-1 items-center justify-center py-20">
                        <Ionicons
                            name="chatbubble-ellipses-outline"
                            size={45}
                            color="#666666"
                        />

                        <Text className="text-[#999999] text-base mt-4">
                            {loading ? 'Loading reviews...' : emptyMessage}
                        </Text>
                    </View>
                }
            />

        </View>
    );
};

export default ReviewColumn;
