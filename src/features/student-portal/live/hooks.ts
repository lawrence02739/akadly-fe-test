import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  fetchStudentAttendanceSummary,
  fetchStudentCalendar,
  fetchStudentLiveNow,
  fetchStudentLivePreferences,
  fetchStudentUpcoming,
  joinStudentLiveClass,
  removeStudentClassReminder,
  setStudentClassReminder,
  updateStudentLivePreferences,
} from './api';
import type { CalendarView, StudentLivePreferences } from './types';

export const studentLiveKeys = {
  all: ['student-live'] as const,
  calendar: (date: string, view: CalendarView, timezone: string) =>
    [...studentLiveKeys.all, 'calendar', date, view, timezone] as const,
  upcoming: (limit: number) =>
    [...studentLiveKeys.all, 'upcoming', limit] as const,
  liveNow: () => [...studentLiveKeys.all, 'live-now'] as const,
  attendance: () => [...studentLiveKeys.all, 'attendance'] as const,
  preferences: () => [...studentLiveKeys.all, 'preferences'] as const,
};

export function useStudentCalendar(
  date: string,
  view: CalendarView,
  timezone: string,
) {
  return useQuery({
    queryKey: studentLiveKeys.calendar(date, view, timezone),
    queryFn: () => fetchStudentCalendar({ date, view, timezone }),
  });
}

export function useStudentUpcoming(limit = 3) {
  return useQuery({
    queryKey: studentLiveKeys.upcoming(limit),
    queryFn: () => fetchStudentUpcoming(limit),
    refetchInterval: 60_000,
  });
}

export function useStudentLiveNow() {
  return useQuery({
    queryKey: studentLiveKeys.liveNow(),
    queryFn: fetchStudentLiveNow,
    refetchInterval: 60_000,
  });
}

export function useStudentAttendanceSummary() {
  return useQuery({
    queryKey: studentLiveKeys.attendance(),
    queryFn: fetchStudentAttendanceSummary,
  });
}

export function useStudentLivePreferences() {
  return useQuery({
    queryKey: studentLiveKeys.preferences(),
    queryFn: fetchStudentLivePreferences,
  });
}

export function useToggleDailyReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => updateStudentLivePreferences(enabled),
    onMutate: async (enabled) => {
      await queryClient.cancelQueries({
        queryKey: studentLiveKeys.preferences(),
      });
      const prev = queryClient.getQueryData<StudentLivePreferences>(
        studentLiveKeys.preferences(),
      );
      queryClient.setQueryData<StudentLivePreferences>(
        studentLiveKeys.preferences(),
        { dailyReminderEnabled: enabled },
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(studentLiveKeys.preferences(), ctx.prev);
      }
      toast.error('Failed to update daily reminder');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: studentLiveKeys.preferences(),
      });
    },
  });
}

export function useToggleClassReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reminderSet }: { id: string; reminderSet: boolean }) =>
      reminderSet ? removeStudentClassReminder(id) : setStudentClassReminder(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studentLiveKeys.all });
    },
    onError: () => {
      toast.error('Unable to update reminder');
    },
  });
}

export function useJoinLiveClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => joinStudentLiveClass(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: studentLiveKeys.attendance(),
      });
      void queryClient.invalidateQueries({
        queryKey: studentLiveKeys.liveNow(),
      });
    },
  });
}
