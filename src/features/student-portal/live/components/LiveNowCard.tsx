import { useEffect, useState } from 'react';
import { Video, Clock, Users } from 'lucide-react';
import type { StudentLiveClassItem } from '../types';

interface LiveNowCardProps {
  session: StudentLiveClassItem | null | undefined;
  isLoading: boolean;
  onJoin: (id: string) => void;
  onCountdownZero: () => void;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(' : ');
}

export function LiveNowCard({
  session,
  isLoading,
  onJoin,
  onCountdownZero,
}: LiveNowCardProps) {
  const [remainingMs, setRemainingMs] = useState<number>(0);

  useEffect(() => {
    if (!session) return;
    const target = new Date(session.startsAt).getTime();
    const update = () => {
      const diff = target - Date.now();
      setRemainingMs(Math.max(0, diff));
      if (diff <= 0 && diff > -1500) {
        onCountdownZero();
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [session, onCountdownZero]);

  if (isLoading) {
    return (
      <div className="h-64 animate-pulse rounded-2xl bg-[#083F4A]/80 p-5" />
    );
  }

  if (!session) {
    return (
      <div className="rounded-2xl bg-[#083F4A] p-6 text-white">
        <p className="text-sm font-semibold">No live class right now</p>
        <p className="mt-1 text-xs text-white/75">
          Check your calendar for upcoming sessions.
        </p>
      </div>
    );
  }

  const isLive = session.displayStatus === 'LIVE';

  return (
    <div className="rounded-2xl bg-[#083F4A] p-6 text-white">
      <div className="flex items-center justify-between">
        {isLive ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Live Now
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/80">
            Up Next Today
          </span>
        )}
      </div>

      <div className="mt-5 text-center">
        <h3 className="text-lg font-bold">{session.title}</h3>
        <p className="mt-0.5 text-xs text-white/75">
          with {session.instructorName}
        </p>

        <div className="mt-3 flex items-center justify-center gap-4 text-xs text-white/80">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {new Date(session.startsAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {session.joinedCount} Joined
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          disabled={!session.canJoin}
          onClick={() => onJoin(session.id)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#083F4A] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Video className="h-4 w-4" />
          Join Class →
        </button>

        {!isLive && remainingMs > 0 && (
          <div className="rounded-xl bg-white/10 py-2 text-center text-xs text-white/90">
            Class starts in {formatCountdown(remainingMs)}
          </div>
        )}
      </div>
    </div>
  );
}
