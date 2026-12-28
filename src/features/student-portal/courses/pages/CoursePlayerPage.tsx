import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Loader2,
  PlayCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  useStudentCourseStructure,
  useStudentLesson,
  useUpdateLessonProgress,
} from '../hooks/useStudentCourses';
import { studentCoursesApi } from '../api/student-courses.api';

export function CoursePlayerPage() {
  const { courseId = '', nodeId = '' } = useParams<{
    courseId: string;
    nodeId: string;
  }>();
  const navigate = useNavigate();
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);
  const lastSavedPosRef = useRef<number>(0);
  const [startingAssessment, setStartingAssessment] = useState(false);

  const { data: structure } = useStudentCourseStructure(courseId);
  const { data: lesson, isLoading, isError, refetch } = useStudentLesson(courseId, nodeId);
  const updateProgress = useUpdateLessonProgress(courseId, nodeId);

  // Seek to saved position when media loads
  useEffect(() => {
    const el = mediaRef.current;
    if (!el || !lesson) return;
    const onLoaded = () => {
      if (lesson.savedPositionSeconds > 0 && el.duration > lesson.savedPositionSeconds) {
        el.currentTime = lesson.savedPositionSeconds;
      }
    };
    el.addEventListener('loadedmetadata', onLoaded);
    return () => el.removeEventListener('loadedmetadata', onLoaded);
  }, [lesson]);

  // Save every 15s while playing, on pause, and on unmount
  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;

    const savePos = (pos: number) => {
      const rounded = Math.floor(pos);
      if (rounded !== lastSavedPosRef.current) {
        lastSavedPosRef.current = rounded;
        updateProgress.mutate({ positionSeconds: rounded });
      }
    };

    const interval = window.setInterval(() => {
      if (!el.paused) {
        savePos(el.currentTime);
      }
    }, 15000);

    const onPause = () => savePos(el.currentTime);
    el.addEventListener('pause', onPause);

    return () => {
      window.clearInterval(interval);
      el.removeEventListener('pause', onPause);
      savePos(el.currentTime);
    };
  }, [nodeId, updateProgress]);

  const handleMarkCompleted = async () => {
    try {
      await updateProgress.mutateAsync({
        positionSeconds: Math.floor(mediaRef.current?.currentTime ?? 0),
        completed: !lesson?.completed,
      });
      void refetch();
      toast.success(lesson?.completed ? 'Marked as incomplete' : 'Lesson completed!');
    } catch {
      toast.error('Failed to update progress');
    }
  };

  const handleStartAssessment = async () => {
    try {
      setStartingAssessment(true);
      const res = await studentCoursesApi.startOrResumeAssessment(courseId, nodeId);
      navigate(`/student/courses/${courseId}/attempts/${res.attemptId}`);
    } catch {
      toast.error('Unable to start assessment');
    } finally {
      setStartingAssessment(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#0C5A69]" />
      </div>
    );
  }

  if (isError || !lesson) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600">Lesson not found.</p>
        <Link to={`/student/courses/${courseId}`} className="mt-3 inline-block text-sm text-[#0C5A69] hover:underline">
          Back to Course
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row">
      {/* Main Content */}
      <div className="flex-1 space-y-6 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={`/student/courses/${courseId}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Course
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleMarkCompleted()}
              disabled={updateProgress.isPending}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                lesson.completed
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-[#0C5A69] text-white hover:bg-[#094753]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {lesson.completed ? 'Completed' : 'Mark as Completed'}
            </button>

            {lesson.nextNodeId && (
              <Link
                to={`/student/courses/${courseId}/learn/${lesson.nextNodeId}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>

        <h1 className="text-xl font-bold text-slate-900">{lesson.title}</h1>

        {/* Media / Content Viewer */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {lesson.type === 'VIDEO' && lesson.content.url && (
            <video
              ref={mediaRef as React.RefObject<HTMLVideoElement>}
              src={lesson.content.url}
              controls
              className="aspect-video w-full bg-black"
              onError={() => void refetch()}
            />
          )}

          {lesson.type === 'AUDIO' && lesson.content.url && (
            <div className="p-8">
              <audio
                ref={mediaRef as React.RefObject<HTMLAudioElement>}
                src={lesson.content.url}
                controls
                className="w-full"
                onError={() => void refetch()}
              />
            </div>
          )}

          {lesson.type === 'PDF' && lesson.content.url && (
            <iframe
              src={lesson.content.url}
              title={lesson.title}
              className="h-[70vh] w-full"
            />
          )}

          {lesson.type === 'FILE' && lesson.content.url && (
            <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
              <FileText className="h-10 w-10 text-[#0C5A69]" />
              <p className="text-sm text-slate-600">Downloadable resource</p>
              <a
                href={lesson.content.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0C5A69] px-4 py-2 text-sm font-medium text-white hover:bg-[#094753]"
              >
                Download File
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}

          {lesson.type === 'TEXT' && (
            <div
              className="prose max-w-none p-6 text-slate-800"
              dangerouslySetInnerHTML={{ __html: lesson.content.html ?? '' }}
            />
          )}

          {lesson.type === 'LINK' && lesson.content.url && (
            <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
              <ExternalLink className="h-10 w-10 text-[#0C5A69]" />
              <a
                href={lesson.content.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0C5A69] px-4 py-2 text-sm font-medium text-white hover:bg-[#094753]"
              >
                Open External Resource
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}

          {(lesson.type === 'TEST' || lesson.type === 'QUIZ') && (
            <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
              <PlayCircle className="h-12 w-12 text-[#0C5A69]" />
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{lesson.title}</h2>
                <p className="text-sm text-slate-600">
                  Ready to begin? Click below to start or resume your attempt.
                </p>
              </div>
              <button
                type="button"
                disabled={startingAssessment}
                onClick={() => void handleStartAssessment()}
                className="rounded-xl bg-[#0C5A69] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#094753] disabled:opacity-60"
              >
                {startingAssessment
                  ? 'Starting...'
                  : `Start ${lesson.type === 'TEST' ? 'Test' : 'Quiz'}`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Syllabus Sidebar */}
      <aside className="w-full border-t border-slate-200 bg-white lg:w-80 lg:border-l lg:border-t-0">
        <div className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900">
          Course Content
        </div>
        <div className="max-h-[75vh] overflow-y-auto divide-y divide-slate-100">
          {structure?.map((mod) => (
            <div key={mod.id} className="p-3 space-y-1">
              <div className="px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {mod.title}
              </div>
              {mod.children.map((item) => {
                const active = item.id === nodeId;
                return (
                  <Link
                    key={item.id}
                    to={`/student/courses/${courseId}/learn/${item.id}`}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                      active
                        ? 'bg-[#0C5A69]/10 font-medium text-[#0C5A69]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                    )}
                    <span className="line-clamp-1">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
