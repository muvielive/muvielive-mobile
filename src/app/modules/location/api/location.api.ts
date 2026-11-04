import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';

import type {
  CountriesResponse,
  CountryResponse,
  StatesResponse,
  StateResponse,
  CitiesResponse,
  CityResponse,
} from './location.types';

export const LocationApi = {
  countries: (page = 1, size = 500) =>
    apiClient.get<CountriesResponse>(ENDPOINTS.LOCATION.COUNTRIES, {
      params: {
        page,
        size,
      },
    }),

  country: (countryId: string) =>
    apiClient.get<CountryResponse>(
      ENDPOINTS.LOCATION.COUNTRY(countryId),
    ),

  states: (countryId: string) =>
    apiClient.get<StatesResponse>(ENDPOINTS.LOCATION.STATES(countryId)),

  getState: (stateId: string) =>
    apiClient.get<StateResponse>(
      ENDPOINTS.LOCATION.STATE(stateId),
    ),

  cities: (countryId: string, page = 1, size = 1000) =>
    apiClient.get<CitiesResponse>(ENDPOINTS.LOCATION.CITIES(countryId), { params: { page, size } }),

  city: (countryId: string) =>
    apiClient.get<CountryResponse>(
      ENDPOINTS.LOCATION.CITIES(countryId),
    ),

  languages: () =>
    apiClient.get<CountriesResponse>(ENDPOINTS.LOCATION.LANGUAGES),
};