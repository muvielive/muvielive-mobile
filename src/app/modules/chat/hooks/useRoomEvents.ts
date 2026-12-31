import {
  useEffect,
  useState,
} from 'react';

import { chatSocket } from '../websocket/chat.socket';
import type {
  TypingPayload,
} from '../websocket/chat.events';

interface Props {
  roomId?: string;
  currentUserId?: string;
}

interface TypingUser {
  user_id: string;
  is_typing: boolean;
}

export const useRoomEvents = ({
  roomId,
  currentUserId,
}: Props) => {

  const [typingUsers, setTypingUsers] = useState<
    TypingUser[]
  >([]);

  useEffect(() => {

    const unsubscribe = chatSocket.subscribe(
      payload => {

        if (payload.event !== 'typing.update') {
          return;
        }

        const data = payload.data as TypingPayload;

        if (data.room_id !== roomId) return;

        if (data.user_id === currentUserId) return;

        setTypingUsers(previous => {

          const filtered = previous.filter(
            item => item.user_id !== data.user_id
          );

          if (!data.is_typing) {
            return filtered;
          }

          return [
            ...filtered,
            {
              user_id: data.user_id,
              is_typing: true,
            },
          ];
        });

      }
    );

    return unsubscribe;

  }, [roomId, currentUserId]);

  return {
    typingUsers,
    isTyping: typingUsers.length > 0,
  };
};