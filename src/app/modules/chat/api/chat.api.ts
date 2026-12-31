import { Asset } from 'react-native-image-picker';
import { apiClient } from '../../../api/api-client';
import { ENDPOINTS } from '../../../api/endpoints';

import type {
    ChatFilters,
    ChatResponse,
    ChatsResponse,
    InitiateChatRequest,
    MessageFilters,
    MessageResponse,
    MessagesResponse,
    SendMessageRequest,
    WebSocketTicketResponse,
} from './chat.types';

export const ChatApi = {
    initiateChat: (payload: InitiateChatRequest) =>
        apiClient.post<MessageResponse>(ENDPOINTS.CHAT.INITIATE_CHAT, payload),

    chats: (params: ChatFilters) =>
        apiClient.get<ChatsResponse>(ENDPOINTS.CHAT.CHATS, {
            params: params
        }),

    chat: (chatId: string) =>
        apiClient.get<ChatResponse>(ENDPOINTS.CHAT.CHAT(chatId)),

    messages: (chatId: string, params: MessageFilters) =>
        apiClient.get<MessagesResponse>(ENDPOINTS.CHAT.MESSAGES(chatId), {
            params: params
        }),

    sendMessage: (chatId: string, payload: SendMessageRequest) =>
        apiClient.post<MessageResponse>(ENDPOINTS.CHAT.SEND_MESSAGE(chatId), payload),


}

export const getWebSocketTicket =
    async (): Promise<WebSocketTicketResponse> => {

        const response = await apiClient.post(
            ENDPOINTS.CHAT.WEBSOCKET_TICKET
        );

        return response.data;
    };