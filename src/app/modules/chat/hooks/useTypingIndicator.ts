import {
    useCallback,
    useEffect,
    useRef,
} from 'react';

import { chatSocket } from '../websocket/chat.socket';

interface Props {
    roomId?: string;
}

export const useTypingIndicator = ({
    roomId,
}: Props) => {

    const typingRef = useRef(false);

    const timeoutRef = useRef<
        ReturnType<typeof setTimeout> | null
    >(null);

    const stopTyping = useCallback(() => {

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }

        if (!typingRef.current) return;

        chatSocket.send('typing.stop', {
            room_id: roomId,
        });

        typingRef.current = false;

    }, [roomId]);

    const onTyping = useCallback(() => {

        if (!typingRef.current) {

            chatSocket.send('typing.start', {
                room_id: roomId,
            });

            typingRef.current = true;
        }

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
            stopTyping();
        }, 2000);

    }, [roomId, stopTyping]);

    useEffect(() => {
        return () => stopTyping();
    }, [stopTyping]);

    return {
        onTyping,
        stopTyping,
    };
};