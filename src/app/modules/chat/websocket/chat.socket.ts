import { WS_BASE_URL } from '../../../lib/constants';
import type {
  SocketPayload,
} from './chat.events';

type Listener = (
  payload: SocketPayload
) => void;

type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected';

class ChatSocket {

  private socket: WebSocket | null = null;

  private listeners = new Set<Listener>();

  private status: ConnectionStatus = 'disconnected';

  private reconnectTimer:
    ReturnType<typeof setTimeout> | null = null;

  private reconnectAttempts = 0;

  private shouldReconnect = false;

  private ticketProvider: (() => Promise<string>) | null = null;

  private statusListeners = new Set<
    (status: ConnectionStatus) => void
  >();

  private setStatus(status: ConnectionStatus) {
    this.status = status;

    this.statusListeners.forEach(listener => {
      listener(status);
    });
  }

  async connect(
    ticketProvider: () => Promise<string>
  ) {
    this.ticketProvider = ticketProvider;
    this.shouldReconnect = true;

    if (
      this.socket?.readyState === WebSocket.OPEN ||
      this.socket?.readyState === WebSocket.CONNECTING
    ) {
      return;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.setStatus('connecting');

    try {
      const ticket = await ticketProvider();

      if (!this.shouldReconnect) return;

      this.socket = new WebSocket(
        `${WS_BASE_URL}/ws/chat?ticket=${encodeURIComponent(ticket)}`
      );

      this.socket.onopen = () => {
        this.reconnectAttempts = 0;
        this.setStatus('connected');
      };

      this.socket.onmessage = (message) => {
        try {
          const payload = JSON.parse(
            message.data
          ) as SocketPayload;

          this.listeners.forEach(listener => {
            listener(payload);
          });

        } catch (error) {
          console.warn(
            'Invalid WebSocket event',
            error
          );
        }
      };

      this.socket.onerror = (error) => {
        console.warn('WebSocket error', error);
      };

      this.socket.onclose = () => {
        this.socket = null;
        this.setStatus('disconnected');

        this.scheduleReconnect();
      };

    } catch (error) {
      this.setStatus('disconnected');
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (!this.shouldReconnect || !this.ticketProvider) {
      return;
    }

    if (this.reconnectTimer) return;

    const delay = Math.min(
      1000 * 2 ** this.reconnectAttempts,
      30000
    );

    this.reconnectAttempts += 1;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;

      if (this.ticketProvider) {
        void this.connect(this.ticketProvider);
      }
    }, delay);
  }

  send(event: string, data: object) {
    if (this.socket?.readyState !== WebSocket.OPEN) {
      return false;
    }

    this.socket.send(
      JSON.stringify({
        event,
        data,
      })
    );

    return true;
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }

  subscribeStatus(
    listener: (status: ConnectionStatus) => void
  ) {
    this.statusListeners.add(listener);

    listener(this.status);

    return () => {
      this.statusListeners.delete(listener);
    };
  }

  disconnect() {
    this.shouldReconnect = false;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.socket?.close();

    this.socket = null;

    this.setStatus('disconnected');
  }

  getStatus() {
    return this.status;
  }
}

export const chatSocket = new ChatSocket();