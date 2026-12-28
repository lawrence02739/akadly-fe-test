import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, PlayCircle, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { useStudentCourses } from '../hooks/useStudentCourses';
import type { CourseProgressStatus } from '../types/course.types';

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return 'Self-paced';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

export function MyCoursesPage() {
  const [status, setStatus] = useState<CourseProgressStatus>('ALL');
  const { data, isLoading, isError, refetch } = useStudentCourses(status);

  const tabs: Array<{ key: CourseProgressStatus; label: string; count: number }> = [
    { key: 'ALL', label: 'All', count: data?.counts.all ?? 0 },
    { key: 'IN_PROGRESS', label: 'In Progress', count: data?.counts.inProgress ?? 0 },
    { key: 'COMPLETED', label: 'Completed', count: data?.counts.completed ?? 0 },
    { key: 'NOT_STARTED', label: 'Not Started', count: data?.counts.notStarted ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Courses</h1>
          <p className="text-sm text-slate-600">
            Continue learning where you left off or explore your enrolled courses.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => {
          const active = status === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatus(tab.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#0C5A69] text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-[#0C5A69]" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="text-sm font-medium text-red-800">Failed to load your courses.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : !data?.courses.length ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <BookOpen className="h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-800">No courses found</h2>
          <p className="text-sm text-slate-500">
            {status === 'ALL'
              ? 'You are not enrolled in any published courses yet.'
              : 'No courses match the selected filter.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.courses.map((course) => {
            const actionLink = course.lastNodeId
              ? `/student/courses/${course.courseId}/learn/${course.lastNodeId}`
              : `/student/courses/${course.courseId}`;
            const actionLabel =
              course.status === 'COMPLETED'
                ? 'View Details'
                : course.lastNodeId
                  ? 'Continue'
                  : 'Start Course';

            return (
              <div
                key={course.courseId}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative h-40 w-full bg-slate-100">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#0C5A69]/10 to-[#0C5A69]/20">
                      <BookOpen className="h-12 w-12 text-[#0C5A69]/60" />
                    </div>
                  )}
                  {course.batchName && (
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-slate-800 shadow-sm">
                      {course.batchName}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
                  <div className="space-y-2">
                    <h3 className="line-clamp-2 text-base font-semibold text-slate-900">
                      {course.title}
                    </h3>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        {course.completedLessons}/{course.totalLessons} lessons
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDuration(course.durationSeconds)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="mb-1 flex justify-between text-xs font-medium text-slate-600">
                        <span>Progress</span>
                        <span>{course.progressPercent}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#0C5A69] transition-all"
                          style={{ width: `${course.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        to={actionLink}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0C5A69] px-3 py-2 text-sm font-medium text-white hover:bg-[#094753]"
                      >
                        <PlayCircle className="h-4 w-4" />
                        {actionLabel}
                      </Link>
                      <Link
                        to={`/student/courses/${course.courseId}`}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
