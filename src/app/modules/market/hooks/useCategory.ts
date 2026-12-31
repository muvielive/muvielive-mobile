import { useQuery, useQueryClient } from '@tanstack/react-query';

import { MarketApi } from '../api/market.api';
import { Category } from '../api/market.types';
import { useCallback, useEffect, useRef, useState } from 'react';

export const useCategories = () => {
  const query = useQuery({
    queryKey: ['market-categories'],

    queryFn: async () => {
      // 1. Fetch categories
      const response = await MarketApi.categories();

      const categories = response.data.data;

      if (!categories?.length) {
        return [];
      }

      // 2. Extract category IDs
      const categoryIds = categories.map(
        (category: any) => category.id
      );

      // 3. Fetch all category images
      const imagesResponse = await MarketApi.categoryImages(categoryIds);

      const images = imagesResponse.data;

      // 4. Map images to their respective categories
      const imageMap = new Map(
        images.map((item: any) => [
          item.category_id,
          item.image_url,
        ])
      );

      // 5. Return combined categories
      return categories.map((category: any) => ({
        ...category,
        image_url: imageMap.get(category.id) ?? null,
      }));
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    categories: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
  };
};

export const useParentCategories = () => {
  const query = useQuery({
    queryKey: ['market-categories'],

    queryFn: async () => {
      // 1. Fetch categories
      const response = await MarketApi.parentCategories();

      const categories = response.data.data;

      return categories;
    },

    staleTime: 1000 * 60 * 30,

    placeholderData: (previousData) => previousData,
  });

  return {
    categories: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
    isRefreshing: query.isRefetching,
  };
};

export const useParentCategoriesNoImage = () => {
  const query = useQuery({
    queryKey: ['market-categories'],

    queryFn: async () => {
      // 1. Fetch categories
      const response = await MarketApi.parentCategoriesNoImage();

      const categories = response.data.data;

      return categories;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    categories: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
    isRefreshing: query.isRefetching,
  };
};

export const useChildrenCategories = (
  categoryId: string,
  type?: string,
) => {
  const query = useQuery({
    queryKey: ['market-categories', categoryId, type],

    queryFn: async () => {
      // 1. Fetch categories
      const response = await MarketApi.childrenCategories(categoryId, type);

      const categories = response.data.data;

      return categories;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    subCategories: query.data ?? [],

    isLoading2: query.isLoading,
    isFetching2: query.isFetching,
    isError2: query.isError,
    error2: query.error,

    refetch2: query.refetch,
    isRefreshing2: query.isRefetching,
  };
};

export const useChildrenCategoriesNoImage = (
  categoryId: string,
  type?: string,
) => {
  const query = useQuery({
    queryKey: ['market-categories', categoryId, type],

    queryFn: async () => {
      // 1. Fetch categories
      const response = await MarketApi.childrenCategoriesNoImage(categoryId, type);

      const categories = response.data.data;

      return categories;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    subCategories: query.data ?? [],

    isLoading2: query.isLoading,
    isFetching2: query.isFetching,
    isError2: query.isError,
    error2: query.error,

    refetch2: query.refetch,
    isRefreshing2: query.isRefetching,
  };
};

export const useChildrenTypeCategories = (type: string, enabled = true) => {
  const query = useQuery({
    queryKey: ['market-categories', type],
    enabled,

    queryFn: async () => {
      // 1. Fetch categories
      const response = await MarketApi.childrenTypeCategories(type);

      const categories = response.data.data;

      return categories;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    subCategories: query.data ?? [],

    isLoading3: query.isLoading,
    isFetching3: query.isFetching,
    isError3: query.isError,
    error3: query.error,

    refetch3: query.refetch,
    isRefreshing3: query.isRefetching,
  };
};

export const useLoadChildrenCategories = () => {
  const queryClient = useQueryClient();

  return useCallback(
    (categoryId: string) =>
      queryClient.fetchQuery({
        queryKey: ['market-category-children', categoryId],
        queryFn: async () => {
          const response = await MarketApi.childrenCategories(categoryId);
          return response.data.data ?? [];
        },
        staleTime: 1000 * 60 * 5,
      }),
    [queryClient],
  );
};

export const useLoadChildrenCategoriesNoImage = () => {
  const queryClient = useQueryClient();

  return useCallback(
    (categoryId: string) =>
      queryClient.fetchQuery({
        queryKey: ['market-category-children', categoryId],
        queryFn: async () => {
          const response = await MarketApi.childrenCategoriesNoImage(categoryId);
          return response.data.data ?? [];
        },
        staleTime: 1000 * 60 * 5,
      }),
    [queryClient],
  );
};

export function useGroupedCategories() {
  const [groupedCategories, setGroupedCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const loadCategories = useCallback(async (currentRequestId: number) => {
    try {
      const result = await MarketApi.groupedCategories();
      if (currentRequestId !== requestId.current) return;
      const data = result.data.data;
      setGroupedCategories(data);

      if (data?.length === 0) return;

    } catch (requestError) {
      if (currentRequestId === requestId.current) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load market categories.",
        );
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const refetch = useCallback(() => {
    const currentRequestId = ++requestId.current;
    setIsLoading(true);
    setError(null);
    return loadCategories(currentRequestId);
  }, [loadCategories]);

  useEffect(() => {
    const currentRequestId = ++requestId.current;
    void loadCategories(currentRequestId);

    return () => {
      requestId.current += 1;
    };
  }, [loadCategories]);

  return { groupedCategories, isLoading, error, refetch };
}