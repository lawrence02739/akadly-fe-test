import { studentApi } from '../../api/student-api.client';
import type {
  AttemptResultResponse,
  AttemptReviewResponse,
  AttemptSessionResponse,
  CourseProgressStatus,
  CourseStructureNode,
  LessonContentResponse,
  StudentAssessmentItem,
  StudentAssignmentItem,
  StudentCourseDetails,
  StudentCoursesListResponse,
} from '../types/course.types';

function unwrap<T>(res: { data: T | { data: T } }): T {
  const body = res.data as { data?: T };
  return body && typeof body === 'object' && 'data' in body && body.data !== undefined
    ? body.data
    : (res.data as T);
}

export const studentCoursesApi = {
  listCourses: async (status: CourseProgressStatus = 'ALL') => {
    const res = await studentApi.get<StudentCoursesListResponse>(
      '/student/courses',
      { params: { status } },
    );
    return unwrap(res);
  },

  getCourseDetails: async (courseId: string) => {
    const res = await studentApi.get<StudentCourseDetails>(
      `/student/courses/${courseId}`,
    );
    return unwrap(res);
  },

  getCourseStructure: async (courseId: string) => {
    const res = await studentApi.get<CourseStructureNode[]>(
      `/student/courses/${courseId}/structure`,
    );
    return unwrap(res);
  },

  getLessonContent: async (courseId: string, nodeId: string) => {
    const res = await studentApi.get<LessonContentResponse>(
      `/student/courses/${courseId}/lessons/${nodeId}`,
    );
    return unwrap(res);
  },

  updateLessonProgress: async (
    courseId: string,
    nodeId: string,
    payload: { positionSeconds: number; completed?: boolean },
  ) => {
    const res = await studentApi.put<{
      completedLessons: number;
      totalLessons: number;
      progressPercent: number;
    }>(`/student/courses/${courseId}/lessons/${nodeId}/progress`, payload);
    return unwrap(res);
  },

  getAssessments: async (courseId: string, kind: 'TEST' | 'QUIZ') => {
    const res = await studentApi.get<StudentAssessmentItem[]>(
      `/student/courses/${courseId}/assessments`,
      { params: { kind } },
    );
    return unwrap(res);
  },

  getAssignments: async (courseId: string) => {
    const res = await studentApi.get<StudentAssignmentItem[]>(
      `/student/courses/${courseId}/assignments`,
    );
    return unwrap(res);
  },

  startOrResumeAssessment: async (courseId: string, nodeId: string) => {
    const res = await studentApi.post<{ attemptId: string }>(
      `/student/courses/${courseId}/assessments/${nodeId}/attempts`,
    );
    return unwrap(res);
  },

  getAttempt: async (attemptId: string) => {
    const res = await studentApi.get<AttemptSessionResponse>(
      `/student/attempts/${attemptId}`,
    );
    return unwrap(res);
  },

  saveAttemptAnswer: async (
    attemptId: string,
    questionId: string,
    payload: {
      value: unknown;
      markedForReview?: boolean;
      timeSpentSeconds?: number;
    },
  ) => {
    const res = await studentApi.put<{ saved: boolean }>(
      `/student/attempts/${attemptId}/answers/${questionId}`,
      payload,
    );
    return unwrap(res);
  },

  submitAttempt: async (attemptId: string) => {
    const res = await studentApi.post<{
      attemptId: string;
      status: string;
      score: number;
      totalMarks: number;
      percentage: number;
      passed: boolean | null;
    }>(`/student/attempts/${attemptId}/submit`);
    return unwrap(res);
  },

  getAttemptResult: async (attemptId: string) => {
    const res = await studentApi.get<AttemptResultResponse>(
      `/student/attempts/${attemptId}/result`,
    );
    return unwrap(res);
  },

  getAttemptReview: async (attemptId: string) => {
    const res = await studentApi.get<AttemptReviewResponse>(
      `/student/attempts/${attemptId}/review`,
    );
    return unwrap(res);
  },
};
