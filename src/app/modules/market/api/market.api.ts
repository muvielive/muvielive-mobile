import { Asset } from 'react-native-image-picker';
import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';

import type {
  CategoriesResponse,
  CategoryResponse,
  CreateListingRequest,
  ListingResponse,
  ListingMediaResponse,
  ListingThumbnailResponse,
  ListingsResponse,
  ListingMediaListResponse,
  SellerListingDashboardResponse,
  UpdateListingsStatusRequest,
  UpdateListingsStatusResponse,
  RenewAllListingsResponse,
  EditListingRequest,
  ListingFilters,
  SellerResponse,
  ReviewFilters,
  ReviewsResponse,
  EditReviewRequest,
  CreateReviewRequest,
  ReviewResponse,
  ReportFilters,
  ReportResponse,
  CreateReportRequest,
  EditReportRequest,
  MarketListingSaveResponse,
  MarketListingSavesResponse,
} from './market.types';

export const MarketApi = {
  categories: () =>
    apiClient.get<CategoriesResponse>(ENDPOINTS.MARKET.CATEGORIES),

  parentCategories: () =>
    apiClient.get<CategoriesResponse>(ENDPOINTS.MARKET.PARENT_CATEGORIES),

  parentCategoriesNoImage: () =>
    apiClient.get<CategoriesResponse>(ENDPOINTS.MARKET.PARENT_CATEGORIES_NOIMAGE),

  childrenCategories: (categoryId: string, type?: string) =>
    apiClient.get<CategoriesResponse>(
      ENDPOINTS.MARKET.CHILDREN_CATEGORIES(categoryId, type),
    ),

  childrenCategoriesNoImage: (categoryId: string, type?: string) =>
    apiClient.get<CategoriesResponse>(
      ENDPOINTS.MARKET.CHILDREN_CATEGORIES_NOIMAGE(categoryId, type),
    ),

  childrenTypeCategories: (type: string) =>
    apiClient.get<CategoriesResponse>(
      ENDPOINTS.MARKET.CHILDREN_TYPE_CATEGORIES(type),
    ),

  getCategory: (categoryId: string) =>
    apiClient.get<CategoryResponse>(
      ENDPOINTS.MARKET.CATEGORY(categoryId),
    ),

  filterCategory: (categoryId: string, size = 20) =>
    apiClient.get<CategoriesResponse>(ENDPOINTS.MARKET.FILTER_CATEGORIES(categoryId), { params: { size } }),

  groupedCategories() {
    return apiClient.get<CategoriesResponse>(ENDPOINTS.MARKET.GROUPED_CATEGORIES);
  },

  categoryImages: (category_ids: string[]) =>
    apiClient.post(ENDPOINTS.MARKET.CATEGORY_IMAGES, { category_ids }),

  createListing: (payload: CreateListingRequest) =>
    apiClient.post<ListingResponse>(ENDPOINTS.MARKET.ADD_LISTING, payload),

  editListing: (payload: EditListingRequest) =>
    apiClient.put<ListingResponse>(ENDPOINTS.MARKET.UPDATE_LISTING(payload.listingId), payload),

  uploadListingMedia: (listingId: string, media: Asset) => {
    if (!media.uri) {
      throw new Error('The selected image has no file URI.');
    }

    const extension = media.type?.split('/')[1] ?? 'jpg';
    const formData = new FormData();
    formData.append('media', {
      uri: media.uri,
      name: media.fileName ?? `listing.${extension}`,
      type: media.type ?? 'image/jpeg',
    });

    return apiClient.post<ListingMediaResponse>(
      ENDPOINTS.MARKET.UPLOAD_LISTING_MEDIA(listingId),
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },

  uploadListingMedias: (listingId: string, media: Asset[]) => {
    const formData = new FormData();

    media.forEach((asset, index) => {
      if (!asset.uri) {
        throw new Error('A selected listing media file has no URI.');
      }

      const extension = asset.type?.split('/')[1] ?? 'jpg';
      formData.append('media', {
        uri: asset.uri,
        name: asset.fileName ?? `listing_${index}.${extension}`,
        type: asset.type ?? 'image/jpeg',
      });
    });

    return apiClient.post<ListingMediaResponse>(
      ENDPOINTS.MARKET.UPLOAD_LISTING_MEDIAS(listingId),
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },

  ownedListings: (page = 1, size = 20) =>
    apiClient.get<ListingsResponse>(ENDPOINTS.MARKET.OWNED_LISTINGS, {
      params: {
        page,
        size,
      },
    }),

  ownedListing: (listingId: string) =>
    apiClient.get<ListingResponse>(ENDPOINTS.MARKET.OWNED_LISTING(listingId)),

  listingThumbnails: (listing_ids: string[]) =>
    apiClient.post<ListingThumbnailResponse>(
      ENDPOINTS.MARKET.LISTING_THUMBNAILS,
      { listing_ids },
    ),

  listingMedia: (listingId: string) =>
    apiClient.get<ListingMediaListResponse>(
      ENDPOINTS.MARKET.LISTING_MEDIA(listingId),
    ),

  deleteListing: (listingId: string) =>
    apiClient.delete(ENDPOINTS.MARKET.DELETE_LISTING(listingId)),

  sellerDashboard: () =>
    apiClient.get<SellerListingDashboardResponse>(ENDPOINTS.MARKET.SELLER_DASHBOARD),

  updateListingsStatus: (payload: UpdateListingsStatusRequest) =>
    apiClient.post<UpdateListingsStatusResponse>(
      ENDPOINTS.MARKET.UPDATE_LISTINGS_STATUS, payload
    ),

  renewAllListings: () =>
    apiClient.get<RenewAllListingsResponse>(ENDPOINTS.MARKET.RENEW_ALL_LISTINGS),

  listings: (params: ListingFilters) =>
    apiClient.get<ListingsResponse>(ENDPOINTS.MARKET.LISTINGS, {
      params: params,
    }),

  listing: (listingId: string) =>
    apiClient.get<ListingResponse>(ENDPOINTS.MARKET.LISTING(listingId)),

  sellerProfile: (sellerId: string) =>
    apiClient.get<SellerResponse>(ENDPOINTS.MARKET.SELLER_PROFILE(sellerId)),

  sellerListings: (sellerId: string, params: ListingFilters) =>
    apiClient.get<ListingsResponse>(ENDPOINTS.MARKET.SELLER_LISTINGS(sellerId), {
      params: params,
    }),

  similarListings: (listingId: string, params: ListingFilters) =>
    apiClient.get<ListingsResponse>(ENDPOINTS.MARKET.SIMILAR_LISTINGS(listingId), {
      params: params,
    }),

  sellerReviews: (revieweeId: string, params: ReviewFilters) =>
    apiClient.get<ReviewsResponse>(ENDPOINTS.MARKET.SELLER_REVIEWS(revieweeId), {
      params: params,
    }),

  review: (reviewId: string) =>
    apiClient.get<ReviewResponse>(ENDPOINTS.MARKET.REVIEW(reviewId)),

  ownedReviews: (params: ReviewFilters) =>
    apiClient.get<ReviewsResponse>(ENDPOINTS.MARKET.OWNED_REVIEWS, { params: params }),

  ownedReview: (reviewId: string) =>
    apiClient.get<ReviewResponse>(ENDPOINTS.MARKET.OWNED_REVIEW(reviewId)),

  createReview: (payload: CreateReviewRequest) =>
    apiClient.post<ReviewResponse>(ENDPOINTS.MARKET.CREATE_REVIEW, payload),

  editReview: (payload: EditReviewRequest) =>
    apiClient.put<ReviewResponse>(ENDPOINTS.MARKET.UPDATE_REVIEW(payload.reviewId), payload),

  deleteReview: (reviewId: string) =>
    apiClient.delete(ENDPOINTS.MARKET.DELETE_REVIEW(reviewId)),

  report: (reportId: string) =>
    apiClient.get<ReportResponse>(ENDPOINTS.MARKET.REPORT(reportId)),

  ownedReports: (params: ReportFilters) =>
    apiClient.get<ReviewsResponse>(ENDPOINTS.MARKET.OWNED_REPORTS, { params: params }),

  ownedReport: (reportId: string) =>
    apiClient.get<ReportResponse>(ENDPOINTS.MARKET.OWNED_REPORT(reportId)),

  createReport: (payload: CreateReportRequest) =>
    apiClient.post<ReportResponse>(ENDPOINTS.MARKET.CREATE_REPORT, payload),

  editReport: (payload: EditReportRequest) =>
    apiClient.put<ReportResponse>(ENDPOINTS.MARKET.UPDATE_REPORT(payload.reportId), payload),

  deleteReport: (reportId: string) =>
    apiClient.delete(ENDPOINTS.MARKET.DELETE_REPORT(reportId)),

  getSaves: () =>
    apiClient.get<MarketListingSavesResponse>(ENDPOINTS.MARKET.SAVES),

  getSave: (saveId: string) =>
    apiClient.get<MarketListingSaveResponse>(
      ENDPOINTS.MARKET.SAVE(saveId),
    ),

  addSave: (listingId: string) =>
    apiClient.post<MarketListingSaveResponse>(
      ENDPOINTS.MARKET.ADD_SAVE(listingId),
    ),

  removeSave: (listingId: string) =>
    apiClient.delete<MarketListingSaveResponse>(
      ENDPOINTS.MARKET.REMOVE_SAVE(listingId),
    ),

};