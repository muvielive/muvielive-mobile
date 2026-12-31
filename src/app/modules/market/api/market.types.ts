import { ImageSourcePropType } from "react-native";


export interface Category {
  id: string;
  name: string;
  type: string;
  description: string;
  has_brand: boolean;
  image: string;
  image_url?: string;
  listing_count?: 0;
  children?: Category[];
  parent_id?: string;
  conditions?: CategoryCondition[];
  fields?: CategoryFieldAssignment[];
}

export interface CategoryCondition {
  id: string;
  name: string;
  slug: string;
  color: string;
  is_active: boolean;
}

export interface CategoryField {
  id: string;
  key: string;
  name: string;
  type: string;
  placeholder: string;
  options?: CategoryFieldOption[];
  is_required: boolean;
  is_multiple: boolean;
  is_money: boolean;
  is_active: boolean;
}

export interface CategoryFieldOption {
  id: string;
  label: string;
  value: string;
  is_active: boolean;
}

export interface CategoryFieldAssignment {
  id: string;
  category_id: string;
  field_id: string;
  is_active: boolean;
  field: CategoryField;
}

export interface CategoriesData {
  data: Category[];
}

export interface CategoriesResponse {
  success: boolean;
  message: string;
  data: Category[];
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  data: Category;
}

export interface Language {
  id: string;
  name: string;
  code: string;
  nativeName: string;
  is_active: boolean;
}

export interface City {
  id: string;
  name: string;
  state_id: string;
  country_id: string;
  logitude: string;
  latitude: string;
  timezone: string;

}

export interface Country {
  id: string;
  name: string;
  iso3: string;
  iso2: string;
  phonecode: string;
  capital: string;
  currency: string;
  currency_symbol: string;
  nationality: string;
  logitude: string;
  latitude: string;
  timezone: string;

}

export interface Seller {
  user_id: string
  rating: string | number | undefined
  about: string | undefined
  address: string | undefined
  is_active: boolean
}

export interface SellerFull {
  id: string;
  name: string;
  email: string;
  username: string;
  member_id: string;
  phone: string;
  avatar: string;
  gender: string;
  home_address: string;
  office_address: string;
  language_id: string;
  city_id: string;
  country_id: string;
  created_at: string;
  updated_at: string;
  language: Language | undefined | null;
  city: City | undefined | null;
  country: Country | undefined | null;
  image_url?: string
  seller?: Seller
}

export interface SellerResponse {
  success: boolean;
  message: string;
  data: SellerFull;
}


export interface ListingFilters {
  category_id?: string;
  listing_type?: string;
  search?: string;
  page?: number;
  size?: number;
  listing_id?: string;
  min_similarity?: number;
}

export interface OnlineStatus {
  status: string
  is_online: boolean;
  last_seen: string | null | undefined;
}

export interface Listing {
  id: string;
  category_id: string;
  user_id: string;
  name: string;
  slug: string;
  price_from: string;
  price_to: string;
  price: string;
  qty: number;
  currency: string;
  brand: string;
  model?: string | null;
  type: string;
  status: string;
  condition: string;
  availability: string;
  delivery_method: string;
  run_auto_ads: boolean;
  location: string;
  description: string;
  rating: string;
  metadata: Record<string, unknown>;
  is_nearby?: boolean;
  file: string;
  published_at: string;
  created_at: string;
  updated_at: string;
  media?: ListingMedia[];
  thumbnail_url?: string | null;
  image_url?: string | null;
  seller: SellerFull
  online_status: OnlineStatus | null;
  [key: string]: unknown;
}

export interface ListingsData {
  items: Listing[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ListingsResponse {
  success: boolean;
  message: string;
  data: ListingsData;
}

export interface ListingThumbnail {
  listing_id: string;
  thumbnail_url: string;
}

export interface ListingThumbnailResponse {
  success: boolean;
  message: string;
  data: ListingThumbnail[];
}

export type OwnedListing = Listing & {
  thumbnail_url?: string | null;
  image_url?: string | null;
  media_url?: string | null;
};

export interface ListingResponse {
  success: boolean;
  message: string;
  data: Listing;
}

export interface CreateListingRequest {
  category_id: string;
  name: string;
  price_from: number;
  price_to: number;
  currency: string;
  brand: string;
  type: string;
  status: string;
  location: string;
  description: string;
  condition: string;
  availability: string;
  run_auto_ads: boolean;
  offer_delivery: boolean;
  delivery: string | null;
  [key: string]: unknown;
}

export interface EditListingRequest {
  listingId: string;
  category_id: string;
  name: string;
  price_from: number;
  price_to: number;
  currency: string;
  brand: string;
  model: string;
  type: string;
  status: string;
  location: string;
  description: string;
  condition: string;
  availability: string;
  run_auto_ads: boolean;
  offer_delivery: boolean;
  delivery: string | null;
  [key: string]: unknown;
}

export interface ListingMedia {
  created_at: string;
  updated_at: string;
  id: string;
  media_id: string;
  listing_id: string;
  file: string
  media_url: string;
  media_type: string;
  is_thumb?: boolean
  is_thumbnail?: boolean
  sort_order: number;
}

export interface ListingMediaResponse {
  success: boolean;
  message: string;
  data?: {
    listing: Listing;
    media: ListingMedia[];
  };
}

export interface ListingMediaItem {
  media_id: string;
  media_url: string;
  media_type: string;
  is_thumbnail: boolean;
}

export interface ListingMediaListResponse {
  success: boolean;
  message: string;
  data: ListingMediaItem[];
}

export interface SellerListingDashboard {
  listings: number;
  active_listings: number;
  inactive_listings: number;
  inbox_messages: number;
  listing_clicks: number;
  seller_ratings: number
}

export interface SellerListingDashboardResponse {
  success: boolean;
  message: string;
  data: SellerListingDashboard;
}

export interface UpdateListingsStatusRequest {
  listing_ids: string[];
  status: string;
}

export interface UpdateListingsStatusResponse {
  success: boolean;
  message: string;
  data?: string;
}

export interface RenewAllListingsResponse {
  success: boolean;
  message: string;
  data?: string;
}

export interface SellerReview {
  id: string;
  reviewer_name: string;
  reviewer_avatar?: ImageSourcePropType;
  date: string;
  rating: number;
  comment: string;
}

export interface ReviewFilters {
  search?: string;
  page?: number;
  size?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  member_id: string;
  phone: string;
  avatar: string;
  gender: string;
  dob: string;
  who_can_see_dob: string;
  password_changed_at: string;
  home_address: string;
  office_address: string;
  language_id: string;
  city_id: string;
  country_id: string;
  language: Language | undefined | null;
  city: City | undefined | null;
  country: Country | undefined | null;
}

export interface Review {
  id: string,
  reviewer_id: string;
  reviewee_id: string;
  market_listing_id: string;
  rating: string;
  comment: string;
  stars: number;
  status: string;

  created_at: string;
  updated_at: string;

  reviewee: User;
  reviewer: User;
  reviewer_avatar_url?: string | undefined;
}

export interface ReviewsData {
  items: Review[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ReviewsResponse {
  success: boolean;
  message: string;
  data: ReviewsData;
}

export interface ReviewResponse {
  success: boolean;
  message: string;
  data: Review;
}

export interface CreateReviewRequest {
  reviewee_id: string;
  market_listing_id?: string;
  comment: string;
  stars: number;
  status: string;
}

export interface EditReviewRequest {
  reviewId: string;
  comment: string;
  stars: number;
  status: string;
}

export interface ReportFilters {
  search?: string;
  page?: number;
  size?: number;
}

export interface Report {
  id: string,
  reporter_id: string;
  reportee_id: string;
  market_listing_id: string;
  report: string;
  status: string;

  created_at: string;
  updated_at: string;

  reportee: User;
  reporter: User;
  reporter_avatar_url?: string | undefined;
}

export interface ReportsData {
  items: Report[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ReportsResponse {
  success: boolean;
  message: string;
  data: ReportsData;
}

export interface ReportResponse {
  success: boolean;
  message: string;
  data: Report;
}

export interface CreateReportRequest {
  listing_id?: string;
  report: string;
}

export interface EditReportRequest {
  reportId: string;
  report: string;
}

export interface MarketListingSave {
  id: string;
  listing_id: string;
  user_id: string;
  listing: Listing
}

export interface MarketListingSaveResponse {
  success: boolean,
  message: string,
  data: MarketListingSave;
}

export interface MarketListingSavesResponse {
  success: boolean,
  message: string,
  data: MarketListingSave[];
}