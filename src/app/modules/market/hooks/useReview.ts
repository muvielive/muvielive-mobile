import { useMutation, useQuery } from '@tanstack/react-query';

import { MarketApi } from '../api/market.api';
import type { CreateReviewRequest, EditReviewRequest, Review, ReviewFilters, ReviewsData } from '../api/market.types';

export const useCreateReview = () => {
    return useMutation({
        mutationFn: async (payload: CreateReviewRequest) => {
            const response = await MarketApi.createReview(payload);

            if (!response.data.success || !response.data.data?.id) {
                throw new Error(response.data.message || 'Review creation failed.');
            }

            return response.data.data;
        },
    });
};

export const useEditReview = () => {
    return useMutation({
        mutationFn: async (payload: EditReviewRequest) => {
            const response = await MarketApi.editReview(payload);

            if (!response.data.success || !response.data.data?.id) {
                throw new Error(response.data.message || 'Review update failed.');
            }

            return response.data.data;
        },
    });
};

export const useOwnedReviews = (page = 1, size = 20,) => {
    const query = useQuery({
        queryKey: ['market-owned-reviews', page, size],

        queryFn: async () => {
            const response = await MarketApi.ownedReviews({ page, size });

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to load reviews.');
            }

            const items = response.data.data.items;

            return items;
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    return {
        reviews: query.data ?? [],

        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,

        refetch: query.refetch,
        isRefetching: query.isRefetching
    };
};

export const useOwnedReview = (reviewId: string) => {
    const query = useQuery({
        queryKey: ['market-owned-review', reviewId],

        queryFn: async () => {
            const response = await MarketApi.ownedReview(reviewId);

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to load review details.');
            }

            const review = response.data.data;


            return review;
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    return {
        review: query.data,

        isLoading2: query.isLoading,
        isFetching2: query.isFetching,
        isError2: query.isError,
        error2: query.error,

        refetch: query.refetch,
        isRefetching: query.isRefetching
    };
};

export const useReview = (reviewId: string) => {
    const query = useQuery({
        queryKey: ['market-review', reviewId],

        queryFn: async () => {
            const response = await MarketApi.review(reviewId);

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to load review details.');
            }

            const review = response.data.data;


            return review;
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    return {
        review: query.data,

        isLoading2: query.isLoading,
        isFetching2: query.isFetching,
        isError2: query.isError,
        error2: query.error,

        refetch: query.refetch,
        isRefetching: query.isRefetching
    };
};

export const useDeleteReview = () => {
    return useMutation({
        mutationFn: async ({
            reviewId,
        }: {
            reviewId: string;
        }) => {
            const response = await MarketApi.deleteReview(reviewId);

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to delete marketplace review');
            }

            return response.data.data;
        },
    });
};

export const useSellerReviews = (sellerId: string, {
    page = 1,
    size = 20,
    search,
}: ReviewFilters = {}) => {

    const query = useQuery({
        queryKey: [
            'seller-market-reviews',
            sellerId,
            {
                page,
                size,
                search,
            },
        ],

        queryFn: async (): Promise<ReviewsData> => {

            // Fetch reviews using backend filters
            const response = await MarketApi.sellerReviews(sellerId, {
                page,
                size,
                search,
            });

            if (!response.data.success) {
                throw new Error(
                    response.data.message || 'Failed to load reviews.'
                );
            }

            const pagination = response.data.data;

            const items: Review[] = pagination.items ?? [];

            return {
                ...pagination,
                items
            };
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    return {
        // Review data
        reviews: query.data?.items ?? [],

        // Pagination
        pagination: {
            total: query.data?.total ?? 0,
            page: query.data?.page ?? page,
            size: query.data?.size ?? size,
            pages: query.data?.pages ?? 0,
        },

        // Query states
        isLoading3: query.isLoading,
        isFetching3: query.isFetching,
        isError3: query.isError,
        error3: query.error,

        // Refresh
        refetch3: query.refetch,
        isRefetching3: query.isRefetching,
    };
};
