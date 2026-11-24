export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    VERIFY: '/auth/verify-email',
    REFRESH: '/auth/refresh',
    RESEND_CODE: '/auth/resend-code',
    LOGOUT: '/auth/logout',
  },

  MOVIES: {
    LIST: '/movies',
    DETAILS: (id: string) => `/movies/${id}`,
    VIDEO: (id: string, name: string) => `/movies/media/${id}/${name}/video`,
    FILTER: (identifier: string) => `/movies/${identifier}/filter`,

    STREAM: (id: string) => `/movies/media/${id}/stream`,
    STREAM_RESOLUTION: (id: string, resolution: string) => `/movies/media/${id}/stream?resolution=${resolution}`,
    GET_WATCH_PROGRESS: (id: string) => `/movies/watch-progress/${id}`,
    SAVE_WATCH_PROGRESS: '/movies/watch-progress/save',

    RENTALS: '/movies/rentals',
    RENTAL: (id: string) => `/movies/rentals/${id}`,
    CONFIRM_RENTAL: (id: string) => `/movies/rentals/${id}/check-access`,
    RENT_MOVIE: (id: string) => `/movies/rentals/${id}/rent`,
    EXTEND_MOVIE_RENTAL: (id: string) => `/movies/rentals/${id}/extend`,

    FAVORITES: '/movies/favorites',
    FAVORITE: (id: string) => `/movies/favorites/${id}`,
    ADD_FAVORITE: (id: string) => `/movies/favorites/${id}/add`,
    REMOVE_FAVORITE: (id: string) => `/movies/favorites/${id}/remove`,

    CARTS: '/movies/carts',
    CART: (id: string) => `/movies/carts/${id}`,
    ADD_CART: (id: string) => `/movies/carts/${id}/add`,
    REMOVE_CART: (id: string) => `/movies/carts/${id}/remove`,
  },

  PAYMENTS: {
    CREATE_ORDER: '/payments/orders',
    VERIFY: '/payments/verify',
    HISTORY: '/payments/history',
  },

  STREAMING: {
    TOKEN: '/streaming/token',
    START: '/streaming/start',
    HEARTBEAT: '/streaming/heartbeat',
  },

  ACCOUNT: {
    ME: '/account/profile',
    UPDATE: (fieldName: string, fieldValue: string | undefined | Date | null) => `/account/profile?field_name=${fieldName}&field_value=${fieldValue}`,
    WALLET: '/account/wallet/balance',
    WALLET_TOPUP: '/account/wallet/top-up',
    WALLET_TOPUP_VERIFY: (reference: string, tokenId: string) => `/account/wallet/${reference}/verify/${tokenId}`,
    CHANGE_PASSWORD: `/account/change-password`,
    USER_IMAGE: (imageName: string) => `/account/profile/${imageName}/image`,
    UPLOAD_USER_IMAGE: (imageName: string) => `/account/profile/${imageName}/image/upload`,
    REMOVE_USER_IMAGE: (imageName: string) => `/account/profile/${imageName}/image/delete`,
  },


  CREDITS: {
    LIST: '/account/tokens',
    DETAILS: (id: string) => `/account/tokens/${id}`,
  },

  LOCATION: {
    COUNTRIES: '/countries',
    COUNTRY: (id: string) => `/countries/${id}`,
    STATES: (countryId: string) => `/countries/${countryId}/states`,
    STATE: (id: string) => `/countries/${id}/state`,
    CITIES: (countryId: string) => `/countries/${countryId}/cities`,
    LANGUAGES: '/languages',
  },

  MARKET: {
    CATEGORIES: '/market/categories',
    PARENT_CATEGORIES: '/market/categories/parents',
    CHILDREN_CATEGORIES: (categoryId: string) => `/market/categories/${categoryId}/children`,
    CATEGORY: (categoryId: string) => `/market/categories/${categoryId}`,
    CATEGORY_IMAGE: (categoryId: string) => `/market/categories/${categoryId}/image`,
    CATEGORY_IMAGES: '/market/categories/images',
    FILTER_CATEGORIES: (categoryId: string) => `/market/categories/${categoryId}/filter`,
    GROUPED_CATEGORIES: '/market/categories/grouped',
    LISTINGS: '/market/listings',
    LISTING: (listingId: string) => `/market/listings/${listingId}`,
    ADD_LISTING: '/market/listings/create',
    UPDATE_LISTING: (listingId: string) => `/market/listings/${listingId}/update`,
    DELETE_LISTING: (listingId: string) => `/market/listings/${listingId}/delete`,
    OWNED_LISTINGS: '/market/listings/owned',
    OWNED_LISTING: (listingId: string) => `/market/listings/${listingId}/owned`,
    LISTING_SELLER: (userId: string) => `/market/listings/${userId}/seller`,
    UPLOAD_LISTING_MEDIA: (listingId: string) => `/market/listings/${listingId}/media/upload`,
    UPLOAD_LISTING_MEDIAS: (listingId: string) => `/market/listings/${listingId}/medias/upload`,
    LISTING_THUMBNAIL: (listingId: string) => `/market/listings/${listingId}/media/thumbnail`,
    LISTING_MEDIA: (listingId: string) => `/market/listings/${listingId}/media`,
    LISTING_THUMBNAILS: '/market/listings/media/thumbnails',
    SELLER_DASHBOARD: '/market/listings/seller/dashboard',
    UPDATE_LISTINGS_STATUS: '/market/listings/status/update',
    RENEW_ALL_LISTINGS: '/market/listings/renew/all',
    SELLER_PROFILE: (sellerId: string) => `/market/listings/seller/${sellerId}/details`,
  }
};