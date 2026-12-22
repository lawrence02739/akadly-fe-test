import { CheckCircle2, Clock, Award, XCircle } from 'lucide-react';
import type { StudentAttendanceSummary } from '../types';

interface AttendanceStatusProps {
  summary?: StudentAttendanceSummary;
  isLoading: boolean;
  isError: boolean;
}

export function AttendanceStatus({
  summary,
  isLoading,
  isError,
}: AttendanceStatusProps) {
  if (isLoading) {
    return (
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
    );
  }

  if (isError || !summary) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        Unable to load attendance status.
      </div>
    );
  }

  const isOnTrack = summary.standing === 'ON_TRACK';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-sm font-semibold text-slate-900">
        Attendance Status
      </h2>

      <div className="my-5 flex justify-center">
        <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-8 border-[#0C5A69]">
          <span className="text-2xl font-bold text-slate-900">
            {summary.percentage}%
          </span>
          <span className="text-[11px] text-slate-500">Attendance</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <div>
            <p className="font-bold text-slate-900">{summary.attended}</p>
            <p className="text-slate-500">Classes Attended</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
          <XCircle className="h-4 w-4 text-rose-500" />
          <div>
            <p className="font-bold text-slate-900">{summary.missed}</p>
            <p className="text-slate-500">Classes Missed</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
          <Clock className="h-4 w-4 text-[#0C5A69]" />
          <div>
            <p className="font-bold text-slate-900">{summary.totalHours} hrs</p>
            <p className="text-slate-500">Total Hours</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2.5">
          <Award className="h-4 w-4 text-amber-500" />
          <div>
            <p className="font-bold text-slate-900">
              {isOnTrack ? 'On Track' : 'At Risk'}
            </p>
            <p className="text-slate-500">
              {isOnTrack ? 'Keep it up!' : 'Needs attention'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
