import { useCallback, useEffect, useRef, useState } from 'react';

export interface ZoomSessionCredentials {
  sdkKey: string;
  signature: string;
  meetingNumber: string;
  password?: string;
  userName: string;
  userEmail?: string;
  zak?: string;
  tk?: string;
}

export type ZoomMeetingStatus =
  | 'idle'
  | 'initializing'
  | 'joining'
  | 'joined'
  | 'error'
  | 'left';

interface EmbeddedClient {
  init: (args: {
    zoomAppRoot: HTMLElement | undefined;
    language?: string;
    customize?: {
      video?: {
        isResizable?: boolean;
        viewSizes?: {
          default?: { width?: number; height?: number };
        };
      };
      chat?: {
        popper?: {
          disableDraggable?: boolean;
        };
      };
    };
  }) => Promise<unknown> | unknown;
  join: (args: {
    signature: string;
    meetingNumber: string;
    password?: string;
    userName: string;
    userEmail?: string;
    zak?: string;
    tk?: string;
  }) => Promise<unknown> | unknown;
  leaveMeeting: () => Promise<unknown> | unknown;
  destroyClient: () => void;
}

export function useZoomMeeting(
  containerRef: React.RefObject<HTMLDivElement | null>,
  session: ZoomSessionCredentials | null,
) {
  const [status, setStatus] = useState<ZoomMeetingStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const clientRef = useRef<EmbeddedClient | null>(null);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((a) => a + 1);
  }, []);

  const leave = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return;
    try {
      await client.leaveMeeting();
    } catch {
      // ignore leave errors
    }
    try {
      client.destroyClient();
    } catch {
      // ignore destroy errors
    }
    clientRef.current = null;
    setStatus('left');
  }, []);

  useEffect(() => {
    if (!session || !containerRef.current) return;
    let cancelled = false;

    const start = async () => {
      try {
        setStatus('initializing');
        setError(null);

        const mod = await import('@zoom/meetingsdk/embedded');
        if (cancelled) return;

        const ZoomMtgEmbedded = mod.default;
        const client = ZoomMtgEmbedded.createClient() as unknown as EmbeddedClient;
        clientRef.current = client;

        const rect = containerRef.current?.getBoundingClientRect();
        const width = rect?.width ? Math.floor(rect.width) : 800;
        const height = rect?.height ? Math.floor(rect.height) : 500;

        await client.init({
          zoomAppRoot: containerRef.current ?? undefined,
          language: 'en-US',
          customize: {
            video: {
              isResizable: true,
              viewSizes: {
                default: { width, height },
              },
            },
          },
        });
        if (cancelled) return;

        setStatus('joining');
        await client.join({
          signature: session.signature,
          meetingNumber: String(session.meetingNumber),
          password: session.password || '',
          userName: session.userName,
          userEmail: session.userEmail || '',
          ...(session.zak ? { zak: session.zak } : {}),
          ...(session.tk ? { tk: session.tk } : {}),
        });

        if (!cancelled) {
          setStatus('joined');
        }
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof Error
              ? err.message
              : typeof err === 'object' && err !== null && 'reason' in err
                ? String((err as { reason: unknown }).reason)
                : 'Failed to join Zoom meeting';
          setError(msg);
          setStatus('error');
        }
      }
    };

    void start();

    return () => {
      cancelled = true;
      const client = clientRef.current;
      if (client) {
        try {
          void client.leaveMeeting();
        } catch {
          // ignore
        }
        try {
          client.destroyClient();
        } catch {
          // ignore
        }
        clientRef.current = null;
      }
    };
  }, [session, containerRef, attempt]);

  return { status, error, retry, leave };
}
