import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';

import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  VerifyRequest,
  VerifyResponse,
  RefreshRequest,
  RefreshResponse,
  ResendCodeRequest,
  ResendCodeResponse,
} from './auth.types';

export const AuthApi = {
  login: (payload: LoginRequest) =>
    apiClient.post<LoginResponse>(ENDPOINTS.AUTH.LOGIN, payload),

  register: (payload: RegisterRequest) =>
    apiClient.post<RegisterResponse>(ENDPOINTS.AUTH.REGISTER, payload),

  verify: (payload: VerifyRequest) =>
    apiClient.post<VerifyResponse>(ENDPOINTS.AUTH.VERIFY, payload),

  refresh: (payload: RefreshRequest) =>
    apiClient.post<RefreshResponse>(ENDPOINTS.AUTH.REFRESH, payload),

  resendCode: (payload: ResendCodeRequest) =>
    apiClient.post<ResendCodeResponse>(ENDPOINTS.AUTH.RESEND_CODE, payload),

    logout: () =>
      apiClient.post<LoginResponse>(ENDPOINTS.ACCOUNT.LOGOUT),
};