import { studentApi } from '../api/student-api.client';
import type {
  CalendarView,
  RecordingPlaybackResponse,
  StudentAttendanceHistoryResponse,
  StudentAttendanceSummary,
  StudentCalendarResponse,
  StudentLiveClassItem,
  StudentLivePreferences,
  StudentRecordingsResponse,
  StudentUpcomingResponse,
} from './types';

function unwrap<T>(res: { data: { data?: T } | T }): T {
  const body = res.data as { data?: T };
  return body.data !== undefined ? body.data : (res.data as T);
}

export async function fetchStudentCalendar(params: {
  date: string;
  view: CalendarView;
  timezone: string;
}): Promise<StudentCalendarResponse> {
  const res = await studentApi.get('/student/live-classes/calendar', {
    params,
  });
  return unwrap<StudentCalendarResponse>(res);
}

export async function fetchStudentUpcoming(
  limit = 3,
): Promise<StudentUpcomingResponse> {
  const res = await studentApi.get('/student/live-classes/upcoming', {
    params: { limit },
  });
  return unwrap<StudentUpcomingResponse>(res);
}

export async function fetchStudentLiveNow(): Promise<StudentLiveClassItem | null> {
  const res = await studentApi.get('/student/live-classes/live-now');
  return unwrap<StudentLiveClassItem | null>(res);
}

export async function fetchStudentAttendanceSummary(): Promise<StudentAttendanceSummary> {
  const res = await studentApi.get(
    '/student/live-classes/attendance-summary',
  );
  return unwrap<StudentAttendanceSummary>(res);
}

export async function fetchStudentLivePreferences(): Promise<StudentLivePreferences> {
  const res = await studentApi.get('/student/live-classes/preferences');
  return unwrap<StudentLivePreferences>(res);
}

export async function updateStudentLivePreferences(
  dailyReminderEnabled: boolean,
): Promise<StudentLivePreferences> {
  const res = await studentApi.patch('/student/live-classes/preferences', {
    dailyReminderEnabled,
  });
  return unwrap<StudentLivePreferences>(res);
}

export async function joinStudentLiveClass(
  id: string,
): Promise<{ meetingUrl: string }> {
  const res = await studentApi.post(`/student/live-classes/${id}/join`);
  return unwrap<{ meetingUrl: string }>(res);
}

export async function setStudentClassReminder(
  id: string,
): Promise<{ reminderSet: boolean }> {
  const res = await studentApi.put(`/student/live-classes/${id}/reminder`);
  return unwrap<{ reminderSet: boolean }>(res);
}

export async function removeStudentClassReminder(
  id: string,
): Promise<{ reminderSet: boolean }> {
  const res = await studentApi.delete(
    `/student/live-classes/${id}/reminder`,
  );
  return unwrap<{ reminderSet: boolean }>(res);
}

export async function fetchStudentRecordings(params: {
  page?: number;
  limit?: number;
  courseId?: string;
}): Promise<StudentRecordingsResponse> {
  const res = await studentApi.get('/student/live-classes/recordings', {
    params,
  });
  return unwrap<StudentRecordingsResponse>(res);
}

export async function fetchRecordingPlayback(
  recordingId: string,
): Promise<RecordingPlaybackResponse> {
  const res = await studentApi.get(
    `/student/live-classes/recordings/${recordingId}/playback`,
  );
  return unwrap<RecordingPlaybackResponse>(res);
}

export async function fetchStudentAttendanceHistory(params: {
  page?: number;
  limit?: number;
}): Promise<StudentAttendanceHistoryResponse> {
  const res = await studentApi.get('/student/live-classes/attendance', {
    params,
  });
  return unwrap<StudentAttendanceHistoryResponse>(res);
}
