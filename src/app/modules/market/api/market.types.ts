

export interface Category {
  id: string;
  name: string;
  type: string;
  description: string;
  image: string;
  image_url?: string;
  listing_count?: 0;
  children?: Category[];
  parent_id?: string;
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
}

export interface Listing {
  id: string;
  category_id: string;
  user_id: string;
  name: string;
  slug: string;
  price_from: string;
  price_to: string;
  qty: number;
  currency: string;
  brand: string;
  type: string;
  status: string;
  condition: string;
  available: string;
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
  qty: number;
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
}

export interface EditListingRequest {
  listingId: string;
  category_id: string;
  name: string;
  price_from: number;
  price_to: number;
  qty: number;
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
}

export interface ListingMedia {
  created_at: string;
  updated_at: string;
  id: string;
  listing_id: string;
  file: string
  media_type: string;
  is_thumb: boolean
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