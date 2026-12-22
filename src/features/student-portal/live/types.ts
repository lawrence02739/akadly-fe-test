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
