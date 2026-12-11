export interface LoginRequest {
  username: string;
  password: string;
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

export interface Wallet {
    id: string,
    user_id: string,
    balance: number | string,
    previous_balance: number | string,
    currency: string
}

export interface OnlineStatus {
    status: string
    is_online: boolean;
    last_seen: string | null | undefined;
}

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  member_id: string;
  phone: string;
  avatar: string;
  avatar_url: string;
  gender: string | null;
  dob: string | null;
  who_can_see_dob: string | null;
  password_changed_at: string | null;
  home_address: string | null;
  language_id: string | null;
  city_id: string | null;
  country_id: string | null;
  office_address: string | null;
  language: Language | undefined | null;
  city: City | undefined | null;
  country: Country | undefined | null;
  wallet: Wallet | undefined | null;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    access_token: string;
    refresh_token: string;
    token_type: string;
    user: User;
    online_status: OnlineStatus;
    requires_2fa: boolean;
    temp_token: string | null;
    message: string | null;
  };
}

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  city_id: string;
  referral_code: string;
}

export interface RegisterResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface VerifyRequest {
  email: string;
  code: string;
}

export interface VerifyResponse {
  success: boolean;
  message: string;
  data: { success: boolean };
}

export interface ResendCodeRequest {
  email: string;
}

export interface ResendCodeResponse {
  success: boolean;
  message: string;
  data: { success: boolean };
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}