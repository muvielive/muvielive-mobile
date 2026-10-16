export type AuthStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Settings: undefined;
  Search: undefined;
  MarketEntry: undefined;
  Library: undefined;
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
};