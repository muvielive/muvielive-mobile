import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';

import type { CreditsResponse, CreditResponse } from './credit.types';

export const CreditApi = {
  list: () =>
    apiClient.get<CreditsResponse>(ENDPOINTS.CREDITS.LIST),

  get: (creditId: string) =>
    apiClient.get<CreditResponse>(
    ENDPOINTS.CREDITS.DETAILS(creditId),
  ),
};