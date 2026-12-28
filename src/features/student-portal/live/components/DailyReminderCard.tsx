import { Bell } from 'lucide-react';

interface DailyReminderCardProps {
  enabled: boolean;
  isLoading: boolean;
  onToggle: (next: boolean) => void;
}

export function DailyReminderCard({
  enabled,
  isLoading,
  onToggle,
}: DailyReminderCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-[#E9F6F7] to-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-amber-500" />
          <h2 className="text-sm font-semibold text-slate-900">
            Set Daily Reminder
          </h2>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Toggle daily reminder"
          disabled={isLoading}
          onClick={() => onToggle(!enabled)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
            enabled ? 'bg-[#0C5A69]' : 'bg-slate-300'
          } disabled:opacity-60`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-600">
        Get notified at 9:00 AM on days you have scheduled live classes.
      </p>
    </div>
  );
}
