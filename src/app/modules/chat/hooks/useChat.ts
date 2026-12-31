
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChatApi } from '../api/chat.api';
import { Chat, ChatFilters, InitiateChatRequest } from '../api/chat.types';


export const useIntiateChat = () => {
    return useMutation({
        mutationFn: async (payload: InitiateChatRequest) => {
            const response = await ChatApi.initiateChat(payload);

            if (!response.data.success || !response.data.data?.id) {
                throw new Error(response.data.message || 'Chat initiation failed.');
            }

            return response.data.data;
        },
    });
};

export const useChats = (filters: ChatFilters) => {
    const {
        type = "market",
        page = 1,
        size = 20,
        search,
    } = filters;
    const query = useQuery({
        queryKey: ['chats',
            {
                page,
                size,
                search,
            }
        ],

        queryFn: async () => {
            const response = await ChatApi.chats({
                type,
                page,
                size,
                search,
            });

            const pagination = response.data.data;

            const items: Chat[] = pagination.items ?? [];
            const unread: number = pagination.unread_chats ?? 0;

            return {
                ...pagination,
                items,
                unread
            }
        },

        // staleTime: 1000 * 60 * 5,

        placeholderData: (previousData) => previousData,
    });

    const chats: Chat[] = query.data?.items ?? [];
    const unread: number = query.data?.unread ?? 0;

    return {
        chats,
        unread,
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