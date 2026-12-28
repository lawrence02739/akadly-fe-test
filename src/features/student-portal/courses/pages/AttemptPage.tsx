import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Clock, Flag, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { studentCoursesApi } from '../api/student-courses.api';

function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function AttemptPage() {
  const { courseId = '', attemptId = '' } = useParams<{
    courseId: string;
    attemptId: string;
  }>();
  const navigate = useNavigate();

  const { data: attempt, isLoading, isError } = useQuery({
    queryKey: ['student', 'attempt', attemptId],
    queryFn: () => studentCoursesApi.getAttempt(attemptId),
    enabled: Boolean(attemptId),
  });

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Hydrate answers & timer
  useEffect(() => {
    if (!attempt) return;
    if (attempt.status !== 'IN_PROGRESS') {
      navigate(`/student/courses/${courseId}/attempts/${attemptId}/result`, {
        replace: true,
      });
      return;
    }

    const ansMap: Record<string, unknown> = {};
    const markMap: Record<string, boolean> = {};
    for (const a of attempt.answers) {
      ansMap[a.questionId] = a.value;
      markMap[a.questionId] = a.markedForReview;
    }
    setAnswers(ansMap);
    setMarked(markMap);

    if (attempt.expiresAt) {
      const diff = Math.floor(
        (new Date(attempt.expiresAt).getTime() - new Date(attempt.serverNow).getTime()) /
          1000,
      );
      setRemainingSeconds(Math.max(0, diff));
    }
  }, [attempt, attemptId, courseId, navigate]);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      if (currentQ && (!currentQ.options || currentQ.options.length === 0)) {
        const val = answers[currentQ.questionId];
        if (val !== undefined) {
          await saveAnswer(currentQ.questionId, val, Boolean(marked[currentQ.questionId]));
        }
      }
      await studentCoursesApi.submitAttempt(attemptId);
      navigate(`/student/courses/${courseId}/attempts/${attemptId}/result`, {
        replace: true,
      });
    } catch {
      toast.error('Failed to submit attempt');
    } finally {
      setSubmitting(false);
    }
  };

  // Server-based countdown
  useEffect(() => {
    if (remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      void handleSubmit();
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [remainingSeconds]);

  const saveAnswer = async (
    questionId: string,
    value: unknown,
    markedForReview: boolean,
  ) => {
    try {
      setSaveState('saving');
      await studentCoursesApi.saveAttemptAnswer(attemptId, questionId, {
        value,
        markedForReview,
      });
      setSaveState('saved');
    } catch {
      setSaveState('error');
    }
  };

  const questions = attempt?.questions ?? [];
  const currentQ = questions[currentIdx];

  const answeredCount = useMemo(
    () =>
      questions.filter((q) => {
        const v = answers[q.questionId];
        if (v === null || v === undefined || v === '') return false;
        if (Array.isArray(v) && v.length === 0) return false;
        return true;
      }).length,
    [answers, questions],
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#0C5A69]" />
      </div>
    );
  }

  if (isError || !attempt || !currentQ) {
    return (
      <div className="p-8 text-center text-slate-600">
        Unable to load assessment attempt.
      </div>
    );
  }

  const currentVal = answers[currentQ.questionId];
  const isMarked = Boolean(marked[currentQ.questionId]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-[#0C5A69]/10 px-2.5 py-1 text-xs font-semibold text-[#0C5A69]">
            {attempt.kind} • Attempt #{attempt.attemptNo}
          </span>
          <span className="text-xs text-slate-500">
            {saveState === 'saving' && 'Saving...'}
            {saveState === 'saved' && 'Saved'}
            {saveState === 'error' && 'Save failed'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {remainingSeconds !== null && (
            <div
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${
                remainingSeconds < 60
                  ? 'bg-red-50 text-red-700'
                  : 'bg-slate-100 text-slate-800'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatCountdown(remainingSeconds)}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="rounded-lg bg-[#0C5A69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#094753]"
          >
            Submit
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Question Area */}
        <div className="lg:col-span-3 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-700">
              Question {currentIdx + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>+{currentQ.marks} marks</span>
              {currentQ.negativeMarks > 0 && <span>-{currentQ.negativeMarks} negative</span>}
              <button
                type="button"
                onClick={() => {
                  const nextMarked = !isMarked;
                  setMarked((prev) => ({ ...prev, [currentQ.questionId]: nextMarked }));
                  void saveAnswer(currentQ.questionId, currentVal ?? null, nextMarked);
                }}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  isMarked
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {isMarked ? 'Marked' : 'Mark for Review'}
              </button>
            </div>
          </div>

          <div className="text-base font-medium text-slate-900">{currentQ.text}</div>

          {/* Options / Input */}
          {currentQ.options && currentQ.options.length > 0 ? (
            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const isMultiple = currentQ.type === 'MULTIPLE';
                const selected = isMultiple
                  ? Array.isArray(currentVal) && currentVal.includes(opt.id)
                  : currentVal === opt.id;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      let nextVal: unknown;
                      if (isMultiple) {
                        const prevArr = Array.isArray(currentVal) ? currentVal : [];
                        nextVal = prevArr.includes(opt.id)
                          ? prevArr.filter((id) => id !== opt.id)
                          : [...prevArr, opt.id];
                      } else {
                        nextVal = opt.id;
                      }
                      setAnswers((prev) => ({ ...prev, [currentQ.questionId]: nextVal }));
                      void saveAnswer(currentQ.questionId, nextVal, isMarked);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors ${
                      selected
                        ? 'border-[#0C5A69] bg-[#0C5A69]/5 font-medium text-slate-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-[#0C5A69] bg-[#0C5A69] text-white'
                          : 'border-slate-300'
                      }`}
                    >
                      {selected && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <textarea
              rows={4}
              value={typeof currentVal === 'string' || typeof currentVal === 'number' ? String(currentVal) : ''}
              onChange={(e) => {
                const val = e.target.value;
                setAnswers((prev) => ({ ...prev, [currentQ.questionId]: val }));
              }}
              onBlur={() => void saveAnswer(currentQ.questionId, currentVal ?? '', isMarked)}
              placeholder="Type your answer here..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-[#0C5A69] focus:outline-none"
            />
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                if (!currentQ.options?.length && currentVal !== undefined) {
                  void saveAnswer(currentQ.questionId, currentVal, isMarked);
                }
                setCurrentIdx((i) => Math.max(0, i - 1));
              }}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentIdx === questions.length - 1}
              onClick={() => {
                if (!currentQ.options?.length && currentVal !== undefined) {
                  void saveAnswer(currentQ.questionId, currentVal, isMarked);
                }
                setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
              }}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

        {/* Question Palette */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm h-fit space-y-4">
          <div className="text-sm font-semibold text-slate-900">Question Palette</div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const hasAns =
                answers[q.questionId] !== undefined &&
                answers[q.questionId] !== null &&
                answers[q.questionId] !== '' &&
                !(Array.isArray(answers[q.questionId]) && (answers[q.questionId] as unknown[]).length === 0);
              const isFlagged = Boolean(marked[q.questionId]);
              const isCurrent = idx === currentIdx;

              return (
                <button
                  key={q.questionId}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-9 w-full rounded-lg text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'ring-2 ring-[#0C5A69] ring-offset-1 '
                      : ''
                  }${
                    isFlagged
                      ? 'bg-amber-100 text-amber-800'
                      : hasAns
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="space-y-1 text-xs text-slate-500 pt-2 border-t border-slate-100">
            <div>Answered: {answeredCount} / {questions.length}</div>
            <div>Unanswered: {questions.length - answeredCount}</div>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-lg font-semibold text-slate-900">Submit Assessment?</h3>
            </div>
            <p className="text-sm text-slate-600">
              You have answered {answeredCount} of {questions.length} questions.
              Once submitted, you cannot change your answers.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="rounded-lg bg-[#0C5A69] px-4 py-2 text-sm font-semibold text-white hover:bg-[#094753] disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
