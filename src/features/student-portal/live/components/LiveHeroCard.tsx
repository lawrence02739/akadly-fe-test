import type { StudentAttendanceSummary } from '../types';

interface LiveHeroCardProps {
  summary?: StudentAttendanceSummary;
  isLoading: boolean;
}

export function LiveHeroCard({ summary, isLoading }: LiveHeroCardProps) {
  const percentage = summary?.percentage ?? 0;
  const attended = summary?.attended ?? 0;
  const total = summary?.totalClasses ?? 0;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#E6F4F6] to-[#D4ECEF] p-6 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Live learning</h1>
        <p className="mt-1 text-sm text-slate-600">
          Join your live classes, stay on track and never miss a session.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-2xl bg-[#083F4A] px-5 py-3.5 text-white">
        {isLoading ? (
          <div className="h-10 w-36 animate-pulse rounded bg-white/15" />
        ) : (
          <>
            <div>
              <p className="text-xs text-white/75">Your Attendance</p>
              <p className="text-sm font-semibold">
                {attended} / {total} Classes
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-emerald-400 text-xs font-bold">
              {percentage}%
            </div>
          </>
        )}
      </div>
    </div>
  );
}
