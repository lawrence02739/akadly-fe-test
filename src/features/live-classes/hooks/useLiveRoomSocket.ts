import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

export interface LiveRoomParticipant {
  userId: string;
  name: string;
  role: 'HOST' | 'STUDENT';
  online: boolean;
  handRaised: boolean;
  joinedAt: string;
}

export interface LiveRoomMessage {
  id: string;
  senderId?: string;
  senderName: string;
  senderRole?: 'HOST' | 'STUDENT';
  text: string;
  sentAt: string;
}

function getSocketBaseUrl(): string {
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
  return apiBase.replace(/\/api\/v1\/?$/, '');
}

export function useLiveRoomSocket(
  liveClassId: string | undefined,
  initialMessages: LiveRoomMessage[] = [],
) {
  const [connected, setConnected] = useState(false);
  const [participants, setParticipants] = useState<LiveRoomParticipant[]>([]);
  const [messages, setMessages] = useState<LiveRoomMessage[]>(initialMessages);
  const [classEnded, setClassEnded] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (initialMessages.length > 0) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  useEffect(() => {
    if (!liveClassId) return;

    const baseUrl = getSocketBaseUrl();
    const socket = io(`${baseUrl}/live-class-chat`, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    const joinRoom = () => {
      socket.emit('join_room', { liveClassId });
    };

    socket.on('connect', () => {
      setConnected(true);
      joinRoom();
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('presence', (list: LiveRoomParticipant[]) => {
      setParticipants(Array.isArray(list) ? list : []);
    });

    socket.on('chat_message', (msg: LiveRoomMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });

    socket.on(
      'hand_raised',
      (payload: { userId: string; handRaised: boolean }) => {
        setParticipants((prev) =>
          prev.map((p) =>
            p.userId === payload.userId
              ? { ...p, handRaised: payload.handRaised }
              : p,
          ),
        );
      },
    );

    socket.on('class_ended', () => {
      setClassEnded(true);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [liveClassId]);

  const sendMessage = useCallback(
    (text: string): Promise<{ ok: boolean; error?: string }> => {
      return new Promise((resolve) => {
        const socket = socketRef.current;
        if (!socket || !liveClassId || !text.trim()) {
          resolve({ ok: false, error: 'Not connected' });
          return;
        }
        socket.emit(
          'send_message',
          { liveClassId, text: text.trim() },
          (res: { ok: boolean; error?: string }) => {
            resolve(res ?? { ok: true });
          },
        );
      });
    },
    [liveClassId],
  );

  const raiseHand = useCallback(
    (raised: boolean) => {
      const socket = socketRef.current;
      if (!socket || !liveClassId) return;
      socket.emit('raise_hand', { liveClassId, raised });
    },
    [liveClassId],
  );

  return {
    connected,
    participants,
    messages,
    classEnded,
    sendMessage,
    raiseHand,
  };
}
