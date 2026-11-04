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
};