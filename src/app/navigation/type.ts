import { Listing } from "../modules/market/api/market.types";
import { MovieCast } from "../modules/movie/api/movie.types";

export type MarketAction = 'Home' | 'MarketCategories' | 'SellerDashboard';
export type ChatType = 'direct' | 'group' | 'market';

export type AuthStackParamList = {
  Home: undefined;
  Login: {
    marketAction?: MarketAction;
  } | undefined;
  MarketCategories: undefined;
  SellerDashboard: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Verify: undefined,
  Settings: undefined;
  Search: undefined;
  MarketEntry: undefined;
  Library: undefined;
  Profile: undefined;
  LiveAuctions: undefined;
  Movie: {
    movieId: string;
  };
  Cast: undefined;
  MovieStream: {
    movieId: string;
  };
  Topup: undefined;
};

export type UserStackParamList = {
  Home: undefined;
  Login: {
    marketAction?: MarketAction;
  } | undefined;
  Settings: undefined;
  Search: undefined;
  MarketEntry: undefined;
  Movie: {
    movieId: string;
  };
  Cast: {
    casts: MovieCast[];
  };
  MovieStream: {
    movieId: string;
  };
  Wallet: undefined;
  Topup: undefined;
  Library: undefined;
  Profile: undefined;
  ProfilePicture: undefined;
  MarketCategories: undefined;
  MarketSubCategories: {
    categoryId: string;
    categoryName?: string;
    categoryType?: string;
    parentId?: string;
    similarListingId?: string;
    childCount?: number;
  };
  MarketJobServiceCategories: {
    categoryId: string;
    categoryName?: string;
    categoryType?: string;
    parentId?: string;
    similarListingId?: string;
  };
  MarketListings: {
    categoryId?: string;
    categoryName?: string;
    similarListingId?: string;
  };
  MarketListing: {
    listing: Listing;
  };
  CreateMarketListing: {
    categoryId?: string;
    categoryName?: string;
    parentId?: string;
  };
  CreateMarketListingWithCat: {
    categoryId?: string;
    categoryName?: string;
    parentId?: string;
  };
  CreateMarketListingWithSubCat: {
    categoryId: string;
    categoryName?: string;
    parentId?: string;
  };
  EditMarketListing: {
    listing: Listing;
  };
  LiveAuctions: undefined;
  SellerDashboard: undefined;
  SellerMarketListings: undefined;
  SellerMarketListing: {
    listing: Listing;
  };
  MarketSeller: {
    sellerId: string;
  };
  MarketSellerReviews: {
    sellerId: string;
    sellerName: string;
  };
  MarketSavedListings: undefined;
  ChatInbox: {
    type: ChatType | undefined
  };
  ChatMessage: {
    chatId: string;
    userName?: string;
    type: ChatType | undefined;
    listingId?: string;
  };
};

export type AppStackParamList = Omit<
  AuthStackParamList,
  keyof UserStackParamList
> &
  UserStackParamList;