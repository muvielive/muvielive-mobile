import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';

import type { WalletResponse, WalletVerifyRequest, WalletVerifyResponse } from './wallet.types';

export const WalletApi = {

  get: () =>
    apiClient.get<WalletResponse>(
    ENDPOINTS.ACCOUNT.WALLET,
  ),

  verifyWalletTopup: (payload: WalletVerifyRequest) =>
      apiClient.post<WalletVerifyResponse>(ENDPOINTS.ACCOUNT.WALLET_TOPUP_VERIFY(payload.reference, payload.token_id), payload),
};