export type CalendarView = 'MONTH' | 'WEEK' | 'DAY';

export interface StudentLiveClassItem {
  id: string;
  title: string;
  courseTitle: string;
  batchName: string;
  instructorName: string;
  startsAt: string;
  endsAt: string;
  localDate: string;
  displayStatus: 'LIVE' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED' | string;
  canJoin: boolean;
  joinOpensAt: string;
  reminderSet: boolean;
  joinedCount: number;
}

export interface StudentCalendarResponse {
  hasBatches: boolean;
  grouped: Record<string, StudentLiveClassItem[]>;
}

export interface StudentUpcomingResponse {
  hasBatches: boolean;
  items: StudentLiveClassItem[];
}

export interface StudentAttendanceSummary {
  totalClasses: number;
  attended: number;
  missed: number;
  percentage: number;
  totalHours: number;
  standing: 'ON_TRACK' | 'AT_RISK';
}

export interface StudentLivePreferences {
  dailyReminderEnabled: boolean;
}

export interface StudentRecordingItem {
  id: string;
  liveClassId: string;
  title: string;
  courseId: string;
  courseTitle: string;
  batchName: string;
  instructorName: string;
  startsAt: string | null;
  durationSeconds: number;
  source: 'BUNNY' | 'EXTERNAL_URL';
}

export interface StudentRecordingsResponse {
  items: StudentRecordingItem[];
  total: number;
  page: number;
  limit: number;
}

export interface RecordingPlaybackResponse {
  url: string;
  type: 'BUNNY' | 'EXTERNAL';
  expiresAt: string | null;
}

export interface StudentAttendanceHistoryItem {
  liveClassId: string;
  title: string;
  courseTitle: string;
  startsAt: string;
  minutes: number;
  status: 'PENDING' | 'PRESENT' | 'PARTIAL';
}

export interface StudentAttendanceHistoryResponse {
  items: StudentAttendanceHistoryItem[];
  total: number;
  page: number;
  limit: number;
}
