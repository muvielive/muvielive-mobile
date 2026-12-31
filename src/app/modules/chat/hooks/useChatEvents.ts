
import { useEffect } from 'react';

import { chatSocket } from '../websocket/chat.socket';
import { useQueryClient } from '@tanstack/react-query';

export const useChatEvents = () => {

    const queryClient = useQueryClient();

    useEffect(() => {

        const unsubscribe = chatSocket.subscribe(
            payload => {

                switch (payload.event) {

                    case 'message.new': {

                        const message = payload.data;

                        queryClient.invalidateQueries({
                            queryKey: ['chats'],
                        });

                        queryClient.invalidateQueries({
                            queryKey: ['messages', message.room_id],
                        });

                        break;
                    }

                    case 'message.updated': {

                        queryClient.invalidateQueries({
                            queryKey: ['chats'],
                        });

                        break;
                    }

                    case 'message.deleted': {

                        queryClient.invalidateQueries({
                            queryKey: ['chats'],
                        });

                        break;
                    }

                    case 'message.read': {

                        queryClient.invalidateQueries({
                            queryKey: ['chats'],
                        });

                        break;
                    }
                }
            }
        );

        return unsubscribe;

    }, [queryClient]);
};