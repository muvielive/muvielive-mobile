export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    RESEND_CODE: '/auth/resend-code',
    LOGOUT: '/auth/logout',
  },

  MOVIES: {
    LIST: '/movies',
    DETAILS: (id: string) => `/movies/${id}`,
    VIDEO: (id: string, name: string) => `/movies/media/${id}/${name}/video`,
    TRENDING: '/movies/trending',
    FEATURED: '/movies/featured',

    STREAM: (id: string) => `/movies/media/${id}/stream`,
    STREAM_RESOLUTION: (id: string, resolution: string) => `/movies/media/${id}/stream?resolution=${resolution}`,

    RENTALS: '/movies/rentals',
    RENTAL: (id: string) => `/movies/rentals/${id}`,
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
    ME: '/profile',
    UPDATE: '/profile',
    WALLET: '/account/wallet/balance',
    WALLET_TOPUP: '/account/wallet/top-up',
    WALLET_TOPUP_VERIFY: (reference: string, tokenId: string) => `/account/wallet/${reference}/verify/${tokenId}`
  },


  CREDITS: {
    LIST: '/account/tokens',
    DETAILS: (id: string) => `/account/tokens/${id}`,
  },
};