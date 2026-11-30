import React from 'react';
import ReviewColumn from '../../components/ReviewColumn';
import { SellerReview } from '../../api/market.types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserStackParamList } from '../../../../navigation/type';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView, Text, TouchableOpacity, View } from 'react-native';
import { ScreenTopCenter } from '../../../../components/ui/ScreenTopCenter';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSellerReviews } from '../../hooks/useReview';

const reviews: SellerReview[] = [
    {
        id: '1',
        reviewer_name: 'Temitope',
        // reviewer_avatar: require('../assets/avatars/female.png'),
        date: '26 January 2026',
        rating: 3,
        comment: 'Good guy, i recommend seller',
    },
    {
        id: '2',
        reviewer_name: 'Henry',
        // reviewer_avatar: require('../assets/avatars/male.png'),
        date: '30 July 2026',
        rating: 5,
        comment:
            'The device i got from him was perfectly okay, i rate his service 5 star for being sincere, his items are also affordable',
    },
    {
        id: '3',
        reviewer_name: 'Victoria',
        // reviewer_avatar: require('../assets/avatars/female2.png'),
        date: '12 May 2026',
        rating: 2,
        comment:
            'I would have considered rating him 4 stars, but his reply was slow and i needed the item urgently, he should work on responding to customers messages in time',
    },
    {
        id: '4',
        reviewer_name: 'Henry',
        // reviewer_avatar: require('../assets/avatars/male.png'),
        date: '30 July 2026',
        rating: 4,
        comment:
            'The gadget i bought from this seller was quite ok despite being a used item, and the transaction went smoothly, good customer service 👍',
    },
];

interface SellerReviewsScreenProps {
    route: {
        params: {
            sellerId: string;
            sellerName: string;
        };
    };
}

type HomeNavigationProp = NativeStackNavigationProp<UserStackParamList>;

export function SellerReviewsScreen({ route }: SellerReviewsScreenProps) {
    const navigation = useNavigation<HomeNavigationProp>();
    const { sellerId, sellerName } = route.params;

    const {
        reviews,
        isLoading3,
        isFetching3,
        isRefetching3,
        isError3,
        error3
    } = useSellerReviews(sellerId)

    return (
        <SafeAreaView className="flex-1 bg-black pt-12">

            <ScreenTopCenter
                title={`Review of ${sellerName}`}
                // rightIconName="ellipsis-horizontal"
                // screen="market-listing"
                onRightButtonPress={() => navigation.goBack()}
                textLeftSpace="left-0"
            />

            <ReviewColumn
                sellerName={sellerName}
                reviews={reviews}

            />
        </SafeAreaView>
    );
};
