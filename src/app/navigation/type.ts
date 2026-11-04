export type AuthStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Verify: undefined,
  Settings: undefined;
  Search: undefined;
  MarketEntry: undefined;
  Library: undefined;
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
  Settings: undefined;
  Search: undefined;
  MarketEntry: undefined;
  Movie: {
     movieId: string;
  };
  Cast: undefined;
  MovieStream: {
    movieId: string;
  };
  Wallet: undefined;
  Topup: undefined;
  Library: undefined;
  Profile: undefined;
  ProfilePicture: undefined;
  MarketCategories: undefined;
};