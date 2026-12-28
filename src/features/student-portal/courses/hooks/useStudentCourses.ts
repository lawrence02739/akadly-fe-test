import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { studentCoursesApi } from '../api/student-courses.api';
import type { CourseProgressStatus } from '../types/course.types';

export function useStudentCourses(status: CourseProgressStatus = 'ALL') {
  return useQuery({
    queryKey: ['student', 'courses', status],
    queryFn: () => studentCoursesApi.listCourses(status),
  });
}

export function useStudentCourseDetails(courseId: string) {
  return useQuery({
    queryKey: ['student', 'course', courseId],
    queryFn: () => studentCoursesApi.getCourseDetails(courseId),
    enabled: Boolean(courseId),
  });
}

export function useStudentCourseStructure(courseId: string) {
  return useQuery({
    queryKey: ['student', 'course', courseId, 'structure'],
    queryFn: () => studentCoursesApi.getCourseStructure(courseId),
    enabled: Boolean(courseId),
  });
}

export function useStudentLesson(courseId: string, nodeId: string) {
  return useQuery({
    queryKey: ['student', 'course', courseId, 'lesson', nodeId],
    queryFn: () => studentCoursesApi.getLessonContent(courseId, nodeId),
    enabled: Boolean(courseId && nodeId),
  });
}

export function useUpdateLessonProgress(courseId: string, nodeId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { positionSeconds: number; completed?: boolean }) =>
      studentCoursesApi.updateLessonProgress(courseId, nodeId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['student', 'course', courseId] });
      void qc.invalidateQueries({ queryKey: ['student', 'courses'] });
    },
  });
}

export function useCourseAssessments(courseId: string, kind: 'TEST' | 'QUIZ') {
  return useQuery({
    queryKey: ['student', 'course', courseId, 'assessments', kind],
    queryFn: () => studentCoursesApi.getAssessments(courseId, kind),
    enabled: Boolean(courseId),
  });
}

export function useCourseAssignments(courseId: string) {
  return useQuery({
    queryKey: ['student', 'course', courseId, 'assignments'],
    queryFn: () => studentCoursesApi.getAssignments(courseId),
    enabled: Boolean(courseId),
  });
}
