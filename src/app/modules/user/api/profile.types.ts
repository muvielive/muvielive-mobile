import type { Asset } from 'react-native-image-picker';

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

export interface Wallet {
    id: string,
    user_id: string,
    balance: number | string,
    previous_balance: number | string,
    currency: string
}

export interface UserData {
    user: User;
    online_status: OnlineStatus;
    wallet: Wallet;
}

export interface ProfileRequest {
  field_name: string;
  field_value: string | undefined | Date | null;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface ProfileResponse {
  success: boolean;
  message: string;
  data: UserData;
}

export interface UserImageResponse {
  success: boolean;
  message: string;
  data?: {
    id?: string;
    avatar?: string;
    avatar_url?: string;
    is_active: boolean;
  };
}

export interface UploadUserImageVariables {
  imageName: string;
  image: Asset;
}

export interface UseUploadUserImageReturn {
  uploadUserImage: (imageName: string, image: Asset) => Promise<UserImageResponse>;
  isLoading: boolean;
  error: string | null;
}

export interface RemoveImageRequest {
  image_name: string;
}

export interface ReportUserRequest {
  user_id?: string;
  report: string;
  entity?: string;
  entity_id?: string;
}

export interface Report {
  id: string,
  reporter_id: string;
  reportee_id: string;
  entity_id: string;
  entity: string;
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