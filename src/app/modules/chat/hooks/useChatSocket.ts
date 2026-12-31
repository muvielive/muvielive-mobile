import { useEffect } from 'react';

import { useAuthStore } from '../../auth/store/auth.store';
import { getWebSocketTicket } from '../api/chat.api';
import { chatSocket } from '../websocket/chat.socket';

export const useChatSocket = () => {
  const authenticated = useAuthStore(
    state => state.authenticated
  );

  useEffect(() => {

    if (!authenticated) {
      chatSocket.disconnect();
      return;
    }

    void chatSocket.connect(async () => {
      const response = await getWebSocketTicket();

      return response.ticket;
    });

    return () => {
      chatSocket.disconnect();
    };

  }, [authenticated]);
};