import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import type { CalendarView, StudentLiveClassItem } from '../types';

interface StudentCalendarProps {
  selectedDate: string;
  view: CalendarView;
  grouped: Record<string, StudentLiveClassItem[]>;
  isLoading: boolean;
  onSelectDate: (date: string) => void;
  onViewChange: (view: CalendarView) => void;
  onNavigate: (direction: -1 | 1) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function getMonthDays(isoDate: string): Array<{ iso: string; day: number } | null> {
  const [y, m] = isoDate.split('-').map(Number);
  const firstDay = new Date(y, m - 1, 1);
  const daysInMonth = new Date(y, m, 0).getDate();
  const startOffset = firstDay.getDay();
  const cells: Array<{ iso: string; day: number } | null> = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ iso: `${y}-${pad(m)}-${pad(d)}`, day: d });
  }
  return cells;
}

export function StudentCalendar({
  selectedDate,
  view,
  grouped,
  isLoading,
  onSelectDate,
  onViewChange,
  onNavigate,
}: StudentCalendarProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [y, m] = selectedDate.split('-').map(Number);
  const monthLabel = new Date(y, m - 1, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  const cells = getMonthDays(selectedDate);
  const selectedClasses = grouped[selectedDate] ?? [];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4 text-[#0C5A69]" />
          <h2 className="text-sm font-semibold text-slate-900">
            Student Calendar
          </h2>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-xs">
          {(['MONTH', 'WEEK', 'DAY'] as CalendarView[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onViewChange(v)}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                view === v
                  ? 'bg-[#0C5A69] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {v.charAt(0) + v.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-700">
          {monthLabel}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="mt-4 h-48 animate-pulse rounded-xl bg-slate-100" />
      ) : (
        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="py-1 font-medium text-slate-400">
              {wd}
            </div>
          ))}
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} />;
            const isToday = cell.iso === todayIso;
            const isSelected = cell.iso === selectedDate;
            const hasClass = (grouped[cell.iso]?.length ?? 0) > 0;
            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => onSelectDate(cell.iso)}
                className={`relative mx-auto flex h-8 w-8 flex-col items-center justify-center rounded-full transition ${
                  isSelected
                    ? 'bg-[#083F4A] font-semibold text-white'
                    : isToday
                      ? 'border border-[#0C5A69] font-semibold text-[#0C5A69]'
                      : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{cell.day}</span>
                {hasClass && (
                  <span
                    className={`absolute bottom-0.5 h-1 w-1 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-[#0C5A69]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {selectedClasses.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="mb-2 text-xs font-semibold text-slate-600">
            Classes on {selectedDate}
          </p>
          <div className="space-y-1.5">
            {selectedClasses.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-800">{c.title}</span>
                <span className="text-slate-500">
                  {new Date(c.startsAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
