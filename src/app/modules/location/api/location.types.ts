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

export interface CountryResponse {
  success: boolean;
  message: string;
  data: Country;
}

export interface CountriesData {
  items: Country[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface CountriesResponse {
  success: boolean;
  message: string;
  data: CountriesData | Country[];
}

export interface State {
  id: string;
  name: string;
  county_id: string;
  iso3166_2: string;
  iso2: string;
  native: string;
  logitude: string;
  latitude: string;
  timezone: string;
}

export interface StatesData {
  data: State[];
}

export interface StatesResponse {
  success: boolean;
  message: string;
  data: StatesData;
}

export interface StateResponse {
  success: boolean;
  message: string;
  data: State;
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

export interface CityResponse {
  success: boolean;
  message: string;
  data: Country;
}

export interface CitiesData {
  items: City[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface CitiesResponse {
  success: boolean;
  message: string;
  data: CitiesData;
}

export interface Language {
  id: string;
  name: string;
  code: string;
  nativeName: string;
  is_active: boolean;
}

export interface LanguagesData {
  data: Language[];
}

export interface LanguagesResponse {
  success: boolean;
  message: string;
  data: LanguagesData;
}
