import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Clock, Loader2, Trophy, XCircle } from 'lucide-react';
import { studentCoursesApi } from '../api/student-courses.api';

export function ResultPage() {
  const { courseId = '', attemptId = '' } = useParams<{
    courseId: string;
    attemptId: string;
  }>();

  const { data: result, isLoading, isError } = useQuery({
    queryKey: ['student', 'attempt', attemptId, 'result'],
    queryFn: () => studentCoursesApi.getAttemptResult(attemptId),
    enabled: Boolean(attemptId),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#0C5A69]" />
      </div>
    );
  }

  if (isError || !result) {
    return (
      <div className="p-8 text-center text-slate-600">Unable to load result.</div>
    );
  }

  const mins = Math.floor(result.timeTakenSeconds / 60);
  const secs = result.timeTakenSeconds % 60;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <Link
        to={`/student/courses/${courseId}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Course
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {result.kind} • Attempt #{result.attemptNo}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {result.status === 'PENDING_REVIEW'
                ? 'Pending Review'
                : result.passed === true
                  ? 'Passed!'
                  : result.passed === false
                    ? 'Needs Improvement'
                    : 'Completed'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0C5A69]/10 text-[#0C5A69]">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {result.score} / {result.totalMarks}
              </div>
              <div className="text-sm font-medium text-slate-600">
                {result.percentage}%
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Correct
            </div>
            <div className="mt-1 text-xl font-bold text-emerald-900">
              {result.correctCount}
            </div>
          </div>
          <div className="rounded-xl bg-red-50 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-red-700">
              <XCircle className="h-4 w-4" />
              Incorrect
            </div>
            <div className="mt-1 text-xl font-bold text-red-900">
              {result.incorrectCount}
            </div>
          </div>
          <div className="rounded-xl bg-slate-100 p-4">
            <div className="text-xs font-medium text-slate-600">Unattempted</div>
            <div className="mt-1 text-xl font-bold text-slate-900">
              {result.unattemptedCount}
            </div>
          </div>
          <div className="rounded-xl bg-slate-100 p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Clock className="h-4 w-4" />
              Time Taken
            </div>
            <div className="mt-1 text-xl font-bold text-slate-900">
              {mins}m {secs}s
            </div>
          </div>
        </div>

        {result.topicBreakdown.length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="text-sm font-semibold text-slate-900">Topic Breakdown</h2>
            <div className="space-y-2">
              {result.topicBreakdown.map((t) => (
                <div
                  key={t.topic}
                  className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-2.5 text-sm"
                >
                  <span className="font-medium text-slate-800">{t.topic}</span>
                  <span className="text-slate-600">
                    {t.correct} / {t.total} correct
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Link
            to={`/student/courses/${courseId}/attempts/${attemptId}/review`}
            className="rounded-xl bg-[#0C5A69] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094753]"
          >
            Review Answers
          </Link>
        </div>
      </div>
    </div>
  );
}
