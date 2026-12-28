import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  fetchStudentAttendanceHistory,
  fetchStudentAttendanceSummary,
  fetchStudentCalendar,
  fetchStudentLiveNow,
  fetchStudentLivePreferences,
  fetchStudentRecordings,
  fetchStudentUpcoming,
  fetchRecordingPlayback,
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
  attendanceHistory: (page: number, limit: number) =>
    [...studentLiveKeys.all, 'attendance-history', page, limit] as const,
  recordings: (page: number, limit: number, courseId?: string) =>
    [...studentLiveKeys.all, 'recordings', page, limit, courseId ?? ''] as const,
  recordingPlayback: (recordingId: string) =>
    [...studentLiveKeys.all, 'recording-playback', recordingId] as const,
  preferences: () => [...studentLiveKeys.all, 'preferences'] as const,
};

export function useStudentRecordings(
  page = 1,
  limit = 12,
  courseId?: string,
) {
  return useQuery({
    queryKey: studentLiveKeys.recordings(page, limit, courseId),
    queryFn: () => fetchStudentRecordings({ page, limit, courseId }),
  });
}

export function useRecordingPlayback(recordingId: string | null) {
  return useQuery({
    queryKey: studentLiveKeys.recordingPlayback(recordingId ?? ''),
    queryFn: () => fetchRecordingPlayback(recordingId!),
    enabled: Boolean(recordingId),
    staleTime: 60 * 60 * 1000,
  });
}

export function useStudentAttendanceHistory(page = 1, limit = 20) {
  return useQuery({
    queryKey: studentLiveKeys.attendanceHistory(page, limit),
    queryFn: () => fetchStudentAttendanceHistory({ page, limit }),
  });
}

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
