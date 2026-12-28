import { Bell, Video } from 'lucide-react';
import type { StudentLiveClassItem } from '../types';

interface UpcomingClassesProps {
  items: StudentLiveClassItem[];
  isLoading: boolean;
  isError: boolean;
  onJoin: (id: string) => void;
  onToggleReminder: (id: string, reminderSet: boolean) => void;
  onViewAll: () => void;
}

export function UpcomingClasses({
  items,
  isLoading,
  isError,
  onJoin,
  onToggleReminder,
  onViewAll,
}: UpcomingClassesProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">
          Upcoming Classes
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-medium text-[#0C5A69] hover:underline"
        >
          View All →
        </button>
      </div>

      {isLoading ? (
        <div className="mt-4 space-y-3">
          <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
        </div>
      ) : isError ? (
        <p className="mt-4 text-xs text-rose-600">
          Unable to load upcoming classes.
        </p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-xs text-slate-500">
          No upcoming classes scheduled.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {item.instructorName} •{' '}
                  {new Date(item.startsAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>

              {item.canJoin ? (
                <button
                  type="button"
                  onClick={() => onJoin(item.id)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0C5A69] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#083F4A]"
                >
                  <Video className="h-3.5 w-3.5" />
                  Join Class
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleReminder(item.id, item.reminderSet)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    item.reminderSet
                      ? 'border-[#0C5A69] bg-[#0C5A69]/10 text-[#0C5A69]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Bell className="h-3.5 w-3.5" />
                  {item.reminderSet ? 'Reminded' : 'Remind'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
