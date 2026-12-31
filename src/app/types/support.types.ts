import { Chat } from "../modules/chat/api/chat.types";

export interface SubmitSupportRequest {
  message: string;
  message_type: string;
  type: string;
}

export interface SupportResponse {
  success: boolean;
  message: string;
  data: Chat;
}