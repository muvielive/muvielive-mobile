import { SubmitSupportRequest, SupportResponse } from "../types/support.types";
import { apiClient } from "./api-client";
import { ENDPOINTS } from "./endpoints";



export const SupportApi = {
  submit: (payload: SubmitSupportRequest) =>
    apiClient.post<SupportResponse>(ENDPOINTS.SUPPORT.SUBMIT, payload),
}