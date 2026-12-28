import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Download,
  LogOut,
  Plus,
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { io, type Socket } from 'socket.io-client';
import api from '../../../shared/api/axios';

type RoomTab = 'chat' | 'participants' | 'notes';

interface ChatMessage {
  id: string;
  senderName: string;
  text: string;
  sentAt: string;
}

interface HostSdkSignatureResponse {
  sdkKey: string;
  signature: string;
  meetingNumber: string;
  password?: string;
  zak?: string;
  userName: string;
  userEmail: string;
}

export function PartnerLiveRoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const zoomRootRef = useRef<HTMLDivElement | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const [activeTab, setActiveTab] = useState<RoomTab>('chat');
  const [participants, setParticipants] = useState<
    Array<{
      userId: string;
      name: string;
      role: 'HOST' | 'STUDENT';
      online: boolean;
      handRaised: boolean;
    }>
  >([]);
  const [notes, setNotes] = useState(() =>
    id ? (localStorage.getItem(`host-live-notes-${id}`) ?? '') : '',
  );
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sdkJoined, setSdkJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [senderName, setSenderName] = useState('Instructor');

  useEffect(() => {
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!id) return;
    localStorage.setItem(`host-live-notes-${id}`, notes);
  }, [id, notes]);

  useEffect(() => {
    if (!id) return;
    const baseUrl =
      (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
        /\/api(\/v1)?\/?$/,
        '',
      ) ?? 'http://localhost:3000';
    const socket = io(`${baseUrl}/live-class-chat`, {
      withCredentials: true,
    });
    socketRef.current = socket;
    socket.emit('join_room', { liveClassId: id });
    socket.on('presence', (list: typeof participants) => {
      setParticipants(Array.isArray(list) ? list : []);
    });
    socket.on('chat_message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [id]);

  const handleStartMeeting = async () => {
    if (!id || joining) return;
    setJoining(true);
    setError(null);
    try {
      const res = await api.post<{ data?: HostSdkSignatureResponse }>(
        `/live-classes/${id}/host-session`,
      );
      const sigData =
        (res.data as { data?: HostSdkSignatureResponse }).data ??
        (res.data as unknown as HostSdkSignatureResponse);
      if (sigData?.userName) setSenderName(sigData.userName);

      if (sigData?.sdkKey && sigData?.signature && zoomRootRef.current) {
        const { default: ZoomMtgEmbedded } = await import(
          '@zoom/meetingsdk/embedded'
        );
        const client = ZoomMtgEmbedded.createClient();
        await client.init({
          zoomAppRoot: zoomRootRef.current,
          language: 'en-US',
        });
        await client.join({
          signature: sigData.signature,
          meetingNumber: String(sigData.meetingNumber),
          password: sigData.password ?? '',
          userName: sigData.userName,
          userEmail: sigData.userEmail,
          ...(sigData.zak ? { zak: sigData.zak } : {}),
        });
        setSdkJoined(true);
        return;
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ??
        (err instanceof Error ? err.message : 'Unable to start live class');
      setError(msg);
      toast.error(msg);
    } finally {
      setJoining(false);
    }
  };

  const formatTime = (sec: number) => {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !id || !socketRef.current) return;
    socketRef.current.emit('send_message', {
      liveClassId: id,
      senderName,
      text: chatInput.trim(),
    });
    setChatInput('');
  };

  const insertTimestamp = () => {
    setNotes(
      (prev) => `${prev}${prev ? '\n' : ''}[${formatTime(elapsedSec)}] `,
    );
  };

  const exportNotes = () => {
    const blob = new Blob([notes], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `host-notes-${id ?? 'session'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/partner/live-classes')}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-base font-semibold text-slate-900">
              Host Live Class Room
            </h1>
            <p className="text-xs text-slate-500">Instructor session</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live Now
            <Clock className="ml-1 h-3.5 w-3.5" />
            <span>{formatTime(elapsedSec)}</span>
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!id) return;
              if (!window.confirm('End this live class for all participants?')) {
                return;
              }
              try {
                await api.post(`/live-classes/${id}/end`);
                toast.success('Live class ended');
              } catch {
                // ignore if already ended
              }
              navigate('/partner/live-classes');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            End Class
          </button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 overflow-hidden p-4 lg:grid-cols-3">
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-slate-900 text-white lg:col-span-2">
          <div ref={zoomRootRef} className="h-full w-full" />
          {!sdkJoined && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              {error ? (
                <p className="text-sm text-rose-300">{error}</p>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <p className="text-lg font-semibold">Ready to start class</p>
                  <button
                    type="button"
                    disabled={joining}
                    onClick={() => void handleStartMeeting()}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {joining ? 'Starting...' : 'Start Meeting'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex border-b border-slate-200 px-3 pt-2">
            {(['chat', 'participants', 'notes'] as RoomTab[]).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-2 text-xs font-medium capitalize ${activeTab === tab
                      ? 'border-b-2 border-slate-900 text-slate-900'
                      : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                  {tab}
                </button>
              ),
            )}
          </div>

          <div className="flex flex-1 flex-col overflow-hidden p-4">
            {activeTab === 'chat' && (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {messages.length === 0 ? (
                    <p className="text-center text-xs text-slate-400">
                      No messages yet. Say hello!
                    </p>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl bg-slate-100 px-3 py-2 text-xs"
                      >
                        <div className="mb-0.5 flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">
                            {m.senderName}
                          </span>
                          <span>
                            {new Date(m.sentAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-slate-800">{m.text}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={sendChat} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-400"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-slate-900 p-2 text-white hover:bg-slate-800"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            )}

            {activeTab === 'notes' && (
              <>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Host notes (auto-saved)
                  </span>
                  <button
                    type="button"
                    onClick={insertTimestamp}
                    className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                  >
                    <Plus className="h-3 w-3" />
                    Timestamp
                  </button>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Capture class notes..."
                  className="flex-1 resize-none rounded-xl border border-slate-200 p-3 text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
                <button
                  type="button"
                  onClick={exportNotes}
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export notes
                </button>
              </>
            )}

            {activeTab === 'participants' && (
              <div className="flex-1 space-y-2 overflow-y-auto">
                {participants.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-400">
                    No participants connected yet.
                  </p>
                ) : (
                  participants.map((p) => (
                    <div
                      key={p.userId}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            p.online ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        />
                        <span className="font-medium text-slate-800">
                          {p.name}
                        </span>
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {p.role}
                        </span>
                      </div>
                      {p.handRaised && (
                        <span className="text-amber-600">✋ Raised</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-white px-6 py-3">
        <div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Stable Connection
        </div>

        <div className="flex items-center gap-2">
          {['Mute', 'Stop Video', 'Share Screen', 'Raise Hand', 'Chat', 'More'].map(
            (label) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (label === 'Chat') setActiveTab('chat');
                }}
                className={`rounded-xl px-3 py-2 text-xs font-medium transition ${label === 'Share Screen'
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
              >
                {label}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/partner/live-classes')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <LogOut className="h-3.5 w-3.5" />
          End Class
        </button>
      </div>
    </div>
  );
}
