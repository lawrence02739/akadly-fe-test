import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { studentCoursesApi } from '../api/student-courses.api';

export function ReviewPage() {
  const { courseId = '', attemptId = '' } = useParams<{
    courseId: string;
    attemptId: string;
  }>();
  const [filter, setFilter] = useState<'ALL' | 'CORRECT' | 'INCORRECT'>('ALL');

  const { data: review, isLoading, isError } = useQuery({
    queryKey: ['student', 'attempt', attemptId, 'review'],
    queryFn: () => studentCoursesApi.getAttemptReview(attemptId),
    enabled: Boolean(attemptId),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#0C5A69]" />
      </div>
    );
  }

  if (isError || !review) {
    return (
      <div className="p-8 text-center text-slate-600">Unable to load review.</div>
    );
  }

  const filtered = review.questions.filter((q) => {
    if (filter === 'CORRECT') return q.isCorrect === true;
    if (filter === 'INCORRECT') return q.isCorrect === false;
    return true;
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/student/courses/${courseId}/attempts/${attemptId}/result`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Result
        </Link>

        <div className="flex gap-2">
          {(['ALL', 'CORRECT', 'INCORRECT'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                filter === f
                  ? 'bg-[#0C5A69] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((q, idx) => (
          <div
            key={q.questionId}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="font-medium text-slate-900">
                {idx + 1}. {q.text}
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  q.isCorrect === true
                    ? 'bg-emerald-50 text-emerald-700'
                    : q.isCorrect === false
                      ? 'bg-red-50 text-red-700'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                {q.isCorrect === true && <CheckCircle2 className="h-3.5 w-3.5" />}
                {q.isCorrect === false && <XCircle className="h-3.5 w-3.5" />}
                {q.marksAwarded} / {q.marks}
              </span>
            </div>

            <div className="text-sm text-slate-600">
              <span className="font-medium text-slate-800">Your Answer: </span>
              {q.studentAnswer !== null && q.studentAnswer !== undefined
                ? JSON.stringify(q.studentAnswer)
                : 'Unattempted'}
            </div>

            {review.showCorrectAnswers && q.correctAnswer !== undefined && (
              <div className="text-sm text-emerald-700">
                <span className="font-medium">Correct Answer: </span>
                {JSON.stringify(q.correctAnswer)}
              </div>
            )}

            {review.showCorrectAnswers && q.explanation && (
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                <span className="font-semibold">Explanation: </span>
                {q.explanation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
