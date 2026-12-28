import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  useCourseAssessments,
  useCourseAssignments,
  useStudentCourseDetails,
  useStudentCourseStructure,
} from '../hooks/useStudentCourses';
import { studentCoursesApi } from '../api/student-courses.api';

export function CourseDetailsPage() {
  const { courseId = '' } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('syllabus');
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});
  const [startingNodeId, setStartingNodeId] = useState<string | null>(null);

  const { data: details, isLoading, isError } = useStudentCourseDetails(courseId);
  const { data: structure } = useStudentCourseStructure(courseId);
  const { data: tests } = useCourseAssessments(courseId, 'TEST');
  const { data: quizzes } = useCourseAssessments(courseId, 'QUIZ');
  const { data: assignments } = useCourseAssignments(courseId);

  const handleStartAssessment = async (nodeId: string) => {
    try {
      setStartingNodeId(nodeId);
      const res = await studentCoursesApi.startOrResumeAssessment(courseId, nodeId);
      navigate(`/student/courses/${courseId}/attempts/${res.attemptId}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Unable to start assessment';
      toast.error(msg);
    } finally {
      setStartingNodeId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#0C5A69]" />
      </div>
    );
  }

  if (isError || !details) {
    return (
      <div className="mx-auto max-w-4xl p-6 text-center">
        <p className="text-slate-600">Course not found or you are not enrolled.</p>
        <Link to="/student/courses" className="mt-4 inline-block text-sm font-medium text-[#0C5A69] hover:underline">
          Back to My Courses
        </Link>
      </div>
    );
  }

  const firstLessonId = structure
    ?.flatMap((m) => (m.children.length > 0 ? m.children : [m]))
    .find((n) => n.type !== 'MODULE' && n.type !== 'HEADING')?.id;

  const continueNodeId = details.lastNodeId ?? firstLessonId;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <Link
        to="/student/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Courses
      </Link>

      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900">{details.title}</h1>
            {details.description && (
              <p className="text-sm text-slate-600">{details.description}</p>
            )}
            <div className="flex items-center gap-4 pt-1 text-sm text-slate-600">
              <span>
                {details.completedLessons} / {details.totalLessons} lessons completed
              </span>
              <span className="font-semibold text-[#0C5A69]">{details.progressPercent}%</span>
            </div>
            <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#0C5A69]"
                style={{ width: `${details.progressPercent}%` }}
              />
            </div>
          </div>

          {continueNodeId && (
            <Link
              to={`/student/courses/${courseId}/learn/${continueNodeId}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0C5A69] px-5 py-3 text-sm font-semibold text-white hover:bg-[#094753]"
            >
              <PlayCircle className="h-5 w-5" />
              {details.lastNodeId ? 'Continue Learning' : 'Start Course'}
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {details.tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                active
                  ? 'bg-[#0C5A69] text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.key} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'syllabus' && (
        <div className="space-y-3">
          {structure?.map((mod) => {
            const isOpen = openModules[mod.id] ?? true;
            return (
              <div key={mod.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setOpenModules((prev) => ({ ...prev, [mod.id]: !isOpen }))}
                  className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-500" />
                    )}
                    <span className="font-semibold text-slate-900">{mod.title}</span>
                  </div>
                  <span className="text-xs text-slate-500">{mod.children.length} items</span>
                </button>
                {isOpen && (
                  <div className="divide-y divide-slate-100 border-t border-slate-100">
                    {mod.children.map((item) => (
                      <Link
                        key={item.id}
                        to={`/student/courses/${courseId}/learn/${item.id}`}
                        className="flex items-center justify-between px-5 py-3 text-sm hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          {item.completed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <BookOpen className="h-4 w-4 text-slate-400" />
                          )}
                          <span className="text-slate-800">{item.title}</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] uppercase text-slate-600">
                            {item.type}
                          </span>
                        </div>
                        {item.durationSeconds ? (
                          <span className="flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            {Math.ceil(item.durationSeconds / 60)}m
                          </span>
                        ) : null}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {(activeTab === 'tests' || activeTab === 'quizzes') && (
        <div className="grid gap-4 sm:grid-cols-2">
          {(activeTab === 'tests' ? tests : quizzes)?.map((item) => {
            const latest = item.latestAttempt;
            const isInProgress = latest?.status === 'IN_PROGRESS';
            const canStart =
              isInProgress ||
              item.attemptsAllowed === null ||
              item.attemptsUsed < item.attemptsAllowed;

            return (
              <div
                key={item.nodeId}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    {item.difficulty && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {item.difficulty}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Duration: {item.durationMinutes > 0 ? `${item.durationMinutes} min` : 'Untimed'}</span>
                    <span>Marks: {item.totalMarks}</span>
                    <span>
                      Attempts: {item.attemptsUsed}
                      {item.attemptsAllowed !== null ? ` / ${item.attemptsAllowed}` : ''}
                    </span>
                  </div>
                </div>

                {item.attempts && item.attempts.filter((a) => a.status !== 'IN_PROGRESS').length > 0 && (
                  <div className="space-y-1.5">
                    {item.attempts
                      .filter((a) => a.status !== 'IN_PROGRESS')
                      .map((att) => (
                        <div
                          key={att.attemptId}
                          className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="flex items-center gap-1.5 font-medium text-slate-700">
                            <Trophy className="h-3.5 w-3.5 text-amber-500" />
                            Attempt #{att.attemptNo}: {att.score}/{att.totalMarks} ({att.percentage}%)
                          </span>
                          <Link
                            to={`/student/courses/${courseId}/attempts/${att.attemptId}/result`}
                            className="font-medium text-[#0C5A69] hover:underline"
                          >
                            View Result
                          </Link>
                        </div>
                      ))}
                  </div>
                )}

                {canStart && (
                  <button
                    type="button"
                    disabled={startingNodeId === item.nodeId}
                    onClick={() => void handleStartAssessment(item.nodeId)}
                    className="w-full rounded-lg bg-[#0C5A69] px-4 py-2 text-sm font-medium text-white hover:bg-[#094753] disabled:opacity-60"
                  >
                    {startingNodeId === item.nodeId
                      ? 'Starting...'
                      : isInProgress
                        ? 'Resume'
                        : `Start ${item.kind === 'TEST' ? 'Test' : 'Quiz'}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="space-y-3">
          {assignments?.map((a) => (
            <div
              key={a.id}
              className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#0C5A69]" />
                  <h3 className="font-semibold text-slate-900">{a.title}</h3>
                </div>
                {a.description && <p className="text-sm text-slate-600">{a.description}</p>}
              </div>
              {a.totalMarks !== null && (
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  {a.totalMarks} marks
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
