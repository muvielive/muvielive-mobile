import { Listing } from "../../market/api/market.types";
import { OnlineStatus, User } from "../../user/api/profile.types";

export type ChatMessageType = 'text' | 'audio' | 'image' | 'video';
export type MessageDeliveryStatus =
  | 'sending'
  | 'sent'
  | 'failed';

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  sender_name: string;
  reply_to_message_id?: string;
  content?: string;
  type: ChatMessageType;
  created_at: string;
  is_edited: boolean;
  is_read?: boolean;
  reply_to_message?: ChatReply;
}

export interface GroupTopic {
  id: string;
  group_id: string;
  title: string;
  slug: string;
  description: string | null;
  image?: string | null;
  image_url?: string | null;
  created_by: string;
  status: string;
  starts_at: string | null;
  ends_at: string | null;

  created_at?: string;
  updated_at?: string;
}

export interface Group {
  id: string;
  name: string;
  slug: string;
  category: string;
  terms: string;
  description: string;
  image?: string | null;
  image_url?: string | null;
  is_public: boolean;
  is_active: boolean;
  sort_order: string;
  created_at?: string;
  updated_at?: string;
}

export interface InitiateChatRequest {
  message: string;
  message_type: string;
  type: string;
  receiver_id?: string;
  listing_id?: string;
  group_id?: string;
  group_topic_id?: string;
}

export interface MessageMediaURLResponse {
    id: string;
    url: string;
    mime_type?: string;
    media_type?: string;
    position: number;
    duration?: number;
    thumbnail_url?: string;
    original_name?: string;
    file_size?: number;
}

export interface Chat {
  id: string;
  type: string;
  sender_id: string;
  receiver_id: string;
  group_id: string;
  group_topic_id: string;
  listing_id: string;
  is_active: boolean;
  last_message_id: string;
  last_message_at: string;
  user_name: string;
  user_avatar_url?: string;
  listing_name?: string;
  listing_thumbnail_url?: string;

  last_message: Message;
  online_status: OnlineStatus;

  group?: Group;
  group_topic?: GroupTopic;
  sender?: User;
  receiver?: User;
  listing?: Listing;
}

export interface ChatsData {
  items: Chat[];
  unread_chats: number;
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ChatsResponse {
  success: boolean;
  message: string;
  data: ChatsData;
}

export interface ChatResponse {
  success: boolean;
  message: string;
  data: Chat;
}

export interface ChatFilters {
  type: string;
  search?: string;
  page?: number;
  size?: number;
}

export interface ChatReply {
  id: string;
  sender_id: string;
  content: string;
  type: ChatMessageType;
  duration?: string;

  sender?: User;
}

export interface ChatUser {
  id: string;
  name: string;
  avatar_url?: string;
}

export interface Community {
  id: string;
  name: string;
  coverImage: string;
  activeUsers: number;
  latestActivity?: string;
}

export interface MessageFilters {
  search?: string;
  page?: number;
  size?: number;
}

export interface Messages extends Message {
  duration?: string;
  audio_url?: string;
  user_name: string;
  user_avatar_url?: string;
  listing_name?: string;
  listing_thumbnail_url?: string;
  local_status?: MessageDeliveryStatus;

  medias?: MessageMediaURLResponse[];
}

export interface MessagesData {
  items: Messages[];
  chat: Chat;
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface MessagesResponse {
  success: boolean;
  message: string;
  data: MessagesData;
}

export interface MessageResponse {
  success: boolean;
  message: string;
  data: Messages
}

export interface SendMessageRequest {
  content: string;
  type: string;
  reply_to_message_id?: string;
  chatId: string;
}

export interface WebSocketTicketResponse {
  ticket: string;
  expires_in: number;
}


