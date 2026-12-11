import { useMutation, useQuery } from '@tanstack/react-query';

import { MarketApi } from '../api/market.api';
import type { CreateListingRequest, EditListingRequest, Listing, ListingFilters, ListingsData, UpdateListingsStatusRequest } from '../api/market.types';

export const useCreateListing = () => {
  return useMutation({
    mutationFn: async (payload: CreateListingRequest) => {
      const response = await MarketApi.createListing(payload);

      if (!response.data.success || !response.data.data?.id) {
        throw new Error(response.data.message || 'Listing creation failed.');
      }

      return response.data.data;
    },
  });
};

export const useEditListing = () => {
  return useMutation({
    mutationFn: async (payload: EditListingRequest) => {
      const response = await MarketApi.editListing(payload);

      if (!response.data.success || !response.data.data?.id) {
        throw new Error(response.data.message || 'Listing update failed.');
      }

      return response.data.data;
    },
  });
};

export const useOwnedListings = (page = 1, size = 20,) => {
  const query = useQuery({
    queryKey: ['market-owned-listings', page, size],

    queryFn: async () => {
      const response = await MarketApi.ownedListings(page, size);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to load listings.');
      }

      const items = response.data.data.items;
      // if (items.length === 0) {
      //   return [];
      // }

      // const thumbnailsResponse = await MarketApi.listingThumbnails(
      //   items.map((listing) => listing.id),
      // );
      // const thumbnails = thumbnailsResponse.data.data
      // const thumbnailMap = new Map(
      //   thumbnails.map(({ listing_id, thumbnail_url }) => [
      //     listing_id,
      //     thumbnail_url,
      //   ]),
      // );

      // return items.map((listing) => {
      //   const listingMedia = listing.media ?? [];
      //   const mediaThumbnail = listingMedia.find((media) => media.is_thumb)
      //     ?? listingMedia[0];
      //   const thumbnailUrl = thumbnailMap.get(listing.id)
      //     ?? mediaThumbnail?.file
      //     ?? null;

      //   return {
      //     ...listing,
      //     thumbnail_url: thumbnailUrl,
      //     image_url: thumbnailUrl,
      //     media_url: thumbnailUrl,
      //   };
      // });
      return items;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    listings: query.data ?? [],

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
    isRefetching: query.isRefetching
  };
};

export const useOwnedListing = (listingId: string) => {
  const query = useQuery({
    queryKey: ['market-owned-listing', listingId],

    queryFn: async () => {
      const response = await MarketApi.ownedListing(listingId);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to load listing details.');
      }

      const listing = response.data.data;


      return listing;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    listing: query.data,

    isLoading2: query.isLoading,
    isFetching2: query.isFetching,
    isError2: query.isError,
    error2: query.error,

    refetch: query.refetch,
    isRefetching: query.isRefetching
  };
};

export const useDeleteListing = () => {
  return useMutation({
    mutationFn: async ({
      listingId,
    }: {
      listingId: string;
    }) => {
      const response = await MarketApi.deleteListing(listingId);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to delete marketplace listing');
      }

      return response.data.data;
    },
  });
};

export const useSellerDashboard = () => {
  const query = useQuery({
    queryKey: ['market-seller-dashboard',],

    queryFn: async () => {
      const response = await MarketApi.sellerDashboard();

      const dashboard = response.data.data;

      return dashboard
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    dashboard: query.data,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
    isRefetching: query.isRefetching,
  };
}

export const useUpdateListingStatus = () => {
  return useMutation({
    mutationFn: async (payload: UpdateListingsStatusRequest) => {
      const response = await MarketApi.updateListingsStatus(payload);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Listing status update failed.');
      }

      return response.data;
    },
  });
};

export const useRenewAllListngs = () => {
  return useMutation({
    mutationFn: async () => {
      const response = await MarketApi.renewAllListings();

      if (!response.data.success) {
        throw new Error(response.data.message || 'Listings renewal failed.');
      }

      return response.data;
    },
  });
};

// --------------------------------------------------
// Hook
// --------------------------------------------------
export const useListings = (
  filters: ListingFilters = {},
  options: { enabled?: boolean } = {},
) => {
  const {
    page = 1,
    size = 20,
    category_id,
    listing_type,
    search,
    listing_id,
  } = filters;

  const query = useQuery({
    queryKey: [
      'market-listings',
      {
        page,
        size,
        category_id,
        listing_type,
        search,
        listing_id
      },
    ],

    enabled: options.enabled ?? true,

    queryFn: async (): Promise<ListingsData> => {

      // Fetch listings using backend filters
      const response = await MarketApi.listings({
        page,
        size,
        category_id,
        listing_type,
        search,
        listing_id
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Failed to load listings.'
        );
      }

      const pagination = response.data.data;

      const items: Listing[] = pagination.items ?? [];

      return {
        ...pagination,
        items: items.map((listing) => {
          const mediaThumbnail = listing.media?.find((media) => media.is_thumb)
            ?? listing.media?.[0];

          return {
            ...listing,
            image_url: listing.thumbnail_url
              ?? listing.image_url
              ?? mediaThumbnail?.file,
          };
        }),
      };
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    // Listing data
    listings: query.data?.items ?? [],

    // Pagination
    pagination: {
      total: query.data?.total ?? 0,
      page: query.data?.page ?? page,
      size: query.data?.size ?? size,
      pages: query.data?.pages ?? 0,
    },

    // Query states
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    // Refresh
    refetch: query.refetch,
    isRefetching: query.isRefetching,
  };
};

export const useListing = (listingId: string) => {
  const query = useQuery({
    queryKey: ['market-listing', listingId],

    queryFn: async () => {
      const response = await MarketApi.listing(listingId);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to load listing details.');
      }

      const listing = response.data.data;


      return listing;
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    listing: query.data,
    seller: query.data?.seller,
    media: query.data?.media ?? [],
    onlineStatus: query.data?.online_status,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
    isRefetching: query.isRefetching
  };
};

export const useSellerProfile = (sellerId: string) => {
  const query = useQuery({
    queryKey: ['seller-profile', sellerId],

    queryFn: async () => {
      const response = await MarketApi.sellerProfile(sellerId);

      const seller = response.data.data;

      return seller
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    seller: query.data,

    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,

    refetch: query.refetch,
    isRefetching: query.isRefetching,
  };
}

export const useSellerListings = (sellerId: string, {
  page = 1,
  size = 20,
  category_id,
  listing_type,
  search,
}: ListingFilters = {}) => {

  const query = useQuery({
    queryKey: [
      'seller-market-listings',
      sellerId,
      {
        page,
        size,
        category_id,
        listing_type,
        search,
      },
    ],

    queryFn: async (): Promise<ListingsData> => {

      // Fetch listings using backend filters
      const response = await MarketApi.sellerListings(sellerId, {
        page,
        size,
        category_id,
        listing_type,
        search,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Failed to load listings.'
        );
      }

      const pagination = response.data.data;

      const items: Listing[] = pagination.items ?? [];

      return {
        ...pagination,
        items
      };
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    // Listing data
    listings: query.data?.items ?? [],

    // Pagination
    pagination: {
      total: query.data?.total ?? 0,
      page: query.data?.page ?? page,
      size: query.data?.size ?? size,
      pages: query.data?.pages ?? 0,
    },

    // Query states
    isLoading2: query.isLoading,
    isFetching2: query.isFetching,
    isError2: query.isError,
    error2: query.error,

    // Refresh
    refetch: query.refetch,
    isRefetching: query.isRefetching,
  };
};

export const useSimilarListings = (listingId: string, {
  page = 1,
  size = 20,
}: ListingFilters = {}) => {

  const query = useQuery({
    queryKey: [
      'similar-market-listings',
      listingId,
      {
        page,
        size,
        listingId,
      },
    ],

    queryFn: async (): Promise<ListingsData> => {

      // Fetch listings using backend filters
      const response = await MarketApi.similarListings(listingId, {
        page,
        size,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || 'Failed to load listings.'
        );
      }

      const pagination = response.data.data;

      const items: Listing[] = pagination.items ?? [];

      return {
        ...pagination,
        items
      };
    },

    staleTime: 1000 * 60 * 5,

    placeholderData: (previousData) => previousData,
  });

  return {
    // Listing data
    similarListings: query.data?.items ?? [],

    // Pagination
    pagination2: {
      total: query.data?.total ?? 0,
      page: query.data?.page ?? page,
      size: query.data?.size ?? size,
      pages: query.data?.pages ?? 0,
    },

    // Query states
    isLoading2: query.isLoading,
    isFetching2: query.isFetching,
    isError2: query.isError,
    error2: query.error,

    // Refresh
    refetch2: query.refetch,
    isRefetching2: query.isRefetching,
  };
};
