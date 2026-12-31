
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChatApi } from '../api/chat.api';
import { Chat, Message, MessageFilters, Messages, SendMessageRequest } from '../api/chat.types';

export const useSendMessage = () => {
  return useMutation({
    mutationFn: async (payload: SendMessageRequest) => {
      const response = await ChatApi.sendMessage(payload.chatId, payload);

      if (!response.data.success || !response.data.data?.id) {
        throw new Error(response.data.message || 'Listing creation failed.');
      }

      return response.data.data;
    },
  });
};

export const useMessages = (chatId: string, filters: MessageFilters = {},) => {
    const {
        page = 1,
        size = 20,
        search,
    } = filters;
    const query = useQuery({
        queryKey: ['chat-messages', chatId,
            {
                page,
                size,
                search,
            }
        ],

        queryFn: async () => {
            const response = await ChatApi.messages(chatId, {
                page,
                size,
                search,
            });

            const pagination = response.data.data;

            const items: Messages[] = pagination.items ?? [];
            const chat: Chat = pagination.chat ?? null;

            return {
                ...pagination,
                chat,
                items
            }
        },

        staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    const messages: Messages[] = query.data?.items ?? [];
    const chat: Chat | null = query.data?.chat ?? null;

    return {
        messages,
        chat,
        pagination: {
            total: query.data?.total ?? 0,
            page: query.data?.page ?? page,
            size: query.data?.size ?? size,
            pages: query.data?.pages ?? 0,
        },

        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isRefetching: query.isRefetching,
        isError: query.isError,
        error: query.error,

        refetch: query.refetch,
    };
};