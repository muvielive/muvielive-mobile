export type ChatEvent =
  | 'connection.established'
  | 'error'
  | 'chat.join'
  | 'chat.leave'
  | 'message.new'
  | 'message.updated'
  | 'message.deleted'
  | 'typing.start'
  | 'typing.stop'
  | 'typing.update'
  | 'message.delivered'
  | 'message.read'
  | 'presence.update';

export interface SocketPayload<T = any> {
  event: ChatEvent;
  data: T;
}

export interface TypingPayload {
  room_id: string;
  user_id: string;
  is_typing: boolean;
}