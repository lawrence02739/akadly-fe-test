export type CourseProgressStatus = 'ALL' | 'IN_PROGRESS' | 'COMPLETED' | 'NOT_STARTED';

export interface StudentCourseCard {
  courseId: string;
  title: string;
  thumbnail?: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  durationSeconds: number;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  lastNodeId?: string;
  batchName?: string;
}

export interface StudentCoursesListResponse {
  courses: StudentCourseCard[];
  counts: {
    all: number;
    inProgress: number;
    completed: number;
    notStarted: number;
  };
}

export interface CourseTab {
  key: 'syllabus' | 'tests' | 'assignments' | 'quizzes' | string;
  count: number;
}

export interface CourseModuleSummary {
  id: string;
  title: string;
  lessonCount: number;
  durationSeconds: number;
}

export interface StudentCourseDetails {
  courseId: string;
  title: string;
  description?: string;
  thumbnail?: string;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  lastNodeId?: string;
  modules: CourseModuleSummary[];
  tabs: CourseTab[];
}

export interface CourseStructureNode {
  id: string;
  type: string;
  title: string;
  sequence: number;
  completed: boolean;
  durationSeconds?: number;
  children: CourseStructureNode[];
}

export interface LessonContentResponse {
  id: string;
  type: string;
  title: string;
  sequence: number;
  savedPositionSeconds: number;
  completed: boolean;
  previousNodeId: string | null;
  nextNodeId: string | null;
  resources: unknown[];
  content: {
    html?: string;
    url?: string | null;
    fileKey?: string | null;
    durationSeconds?: number;
    startsAt?: string;
    durationMinutes?: number;
    learnerJoinUrl?: string;
    type?: string;
    title?: string;
    supported?: boolean;
  };
}

export interface StudentAssessmentItem {
  nodeId: string;
  kind: 'TEST' | 'QUIZ';
  refId: string;
  title: string;
  durationMinutes: number;
  totalMarks: number;
  difficulty?: string;
  attemptsUsed: number;
  attemptsAllowed: number | null;
  availableFrom?: string | null;
  availableTill?: string | null;
  latestAttempt: {
    attemptId: string;
    attemptNo: number;
    status: 'IN_PROGRESS' | 'PENDING_REVIEW' | 'EVALUATED';
    score: number;
    totalMarks: number;
    percentage: number;
    passed: boolean | null;
  } | null;
  attempts?: Array<{
    attemptId: string;
    attemptNo: number;
    status: 'IN_PROGRESS' | 'PENDING_REVIEW' | 'EVALUATED';
    score: number;
    totalMarks: number;
    percentage: number;
    passed: boolean | null;
  }>;
}

export interface StudentAssignmentItem {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  totalMarks: number | null;
}

export interface AttemptQuestion {
  questionId: string;
  type: string;
  text: string;
  subject?: string;
  topic?: string;
  options?: Array<{ id: string; text: string }>;
  promptData?: Record<string, unknown>;
  marks: number;
  negativeMarks: number;
  supported: boolean;
}

export interface AttemptAnswerState {
  questionId: string;
  value: unknown;
  markedForReview: boolean;
  timeSpentSeconds: number;
}

export interface AttemptSessionResponse {
  attemptId: string;
  courseId: string;
  nodeId: string;
  kind: 'TEST' | 'QUIZ';
  attemptNo: number;
  status: 'IN_PROGRESS' | 'PENDING_REVIEW' | 'EVALUATED';
  startedAt: string;
  expiresAt: string | null;
  serverNow: string;
  questions: AttemptQuestion[];
  answers: AttemptAnswerState[];
}

export interface AttemptResultResponse {
  attemptId: string;
  courseId: string;
  nodeId: string;
  kind: 'TEST' | 'QUIZ';
  attemptNo: number;
  status: 'IN_PROGRESS' | 'PENDING_REVIEW' | 'EVALUATED';
  score: number;
  totalMarks: number;
  percentage: number;
  passed: boolean | null;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  timeTakenSeconds: number;
  topicBreakdown: Array<{ topic: string; total: number; correct: number }>;
}

export interface AttemptReviewResponse {
  attemptId: string;
  courseId: string;
  nodeId: string;
  showCorrectAnswers: boolean;
  questions: Array<{
    questionId: string;
    type: string;
    text: string;
    topic?: string;
    options?: Array<{ id: string; text: string }>;
    marks: number;
    negativeMarks: number;
    studentAnswer: unknown;
    isCorrect: boolean | null;
    marksAwarded: number;
    correctAnswer?: unknown;
    explanation?: string;
  }>;
}
