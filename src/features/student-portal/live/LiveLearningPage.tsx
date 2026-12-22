import { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import type { CalendarView } from './types';
import {
  studentLiveKeys,
  useJoinLiveClass,
  useStudentAttendanceSummary,
  useStudentCalendar,
  useStudentLiveNow,
  useStudentLivePreferences,
  useStudentUpcoming,
  useToggleClassReminder,
  useToggleDailyReminder,
} from './hooks';
import { LiveHeroCard } from './components/LiveHeroCard';
import { StudentCalendar } from './components/StudentCalendar';
import { UpcomingClasses } from './components/UpcomingClasses';
import { DailyReminderCard } from './components/DailyReminderCard';
import { AttendanceStatus } from './components/AttendanceStatus';
import { LiveNowCard } from './components/LiveNowCard';

export function LiveLearningPage() {
  const queryClient = useQueryClient();
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [view, setView] = useState<CalendarView>('MONTH');

  const calendarQuery = useStudentCalendar(selectedDate, view, timezone);
  const upcomingQuery = useStudentUpcoming(3);
  const liveNowQuery = useStudentLiveNow();
  const attendanceQuery = useStudentAttendanceSummary();
  const preferencesQuery = useStudentLivePreferences();

  const toggleDailyReminder = useToggleDailyReminder();
  const toggleClassReminder = useToggleClassReminder();
  const joinLiveClass = useJoinLiveClass();

  const handleNavigate = (direction: -1 | 1) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const next = new Date(y, m - 1, d);
    if (view === 'MONTH') {
      next.setMonth(next.getMonth() + direction);
    } else if (view === 'WEEK') {
      next.setDate(next.getDate() + direction * 7);
    } else {
      next.setDate(next.getDate() + direction);
    }
    setSelectedDate(next.toISOString().slice(0, 10));
  };

  const handleJoin = async (id: string) => {
    const tab = window.open('about:blank', '_blank');
    if (tab) {
      tab.opener = null;
    }
    try {
      const { meetingUrl } = await joinLiveClass.mutateAsync(id);
      if (tab) {
        tab.location.href = meetingUrl;
      } else {
        window.open(meetingUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err: unknown) {
      if (tab) {
        tab.close();
      }
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Unable to join this class right now';
      toast.error(message);
    }
  };

  const handleCountdownZero = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: studentLiveKeys.liveNow() });
    void queryClient.invalidateQueries({
      queryKey: studentLiveKeys.upcoming(3),
    });
  }, [queryClient]);

  const hasBatches =
    calendarQuery.data?.hasBatches ?? upcomingQuery.data?.hasBatches ?? true;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {!hasBatches && !calendarQuery.isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-base font-semibold text-slate-900">
            You are not assigned to a batch yet.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Once you are enrolled in a batch, your live classes will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main column (2/3) */}
          <div className="space-y-6 lg:col-span-2">
            <LiveHeroCard
              summary={attendanceQuery.data}
              isLoading={attendanceQuery.isLoading}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <StudentCalendar
                selectedDate={selectedDate}
                view={view}
                grouped={calendarQuery.data?.grouped ?? {}}
                isLoading={calendarQuery.isLoading}
                onSelectDate={setSelectedDate}
                onViewChange={setView}
                onNavigate={handleNavigate}
              />

              <UpcomingClasses
                items={upcomingQuery.data?.items ?? []}
                isLoading={upcomingQuery.isLoading}
                isError={upcomingQuery.isError}
                onJoin={(id) => void handleJoin(id)}
                onToggleReminder={(id, reminderSet) =>
                  toggleClassReminder.mutate({ id, reminderSet })
                }
                onViewAll={() => setView('WEEK')}
              />
            </div>
          </div>

          {/* Right rail (1/3) */}
          <div className="space-y-6">
            <DailyReminderCard
              enabled={preferencesQuery.data?.dailyReminderEnabled ?? false}
              isLoading={preferencesQuery.isLoading}
              onToggle={(next) => toggleDailyReminder.mutate(next)}
            />

            <AttendanceStatus
              summary={attendanceQuery.data}
              isLoading={attendanceQuery.isLoading}
              isError={attendanceQuery.isError}
            />

            <LiveNowCard
              session={liveNowQuery.data}
              isLoading={liveNowQuery.isLoading}
              onJoin={(id) => void handleJoin(id)}
              onCountdownZero={handleCountdownZero}
            />
          </div>
        </div>
      )}
    </div>
  );
}
