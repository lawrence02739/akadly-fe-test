import React, { createContext, useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { studentApi } from '../api/student-api.client';

export interface StudentUser {
  id: string;
  name?: string;
  email: string;
  studentCode?: string;
  courseTitle?: string;
  planName?: string;
  onboardingStatus?: string;
}

interface StudentAuthCtx {
  student: StudentUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const StudentAuthContext = createContext<StudentAuthCtx | null>(null);

export function useStudentAuth(): StudentAuthCtx {
  const ctx = useContext(StudentAuthContext);
  if (!ctx) {
    throw new Error('useStudentAuth must be inside StudentAuthProvider');
  }
  return ctx;
}

export function StudentAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [student, setStudent] = useState<StudentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    const loadMe = async () => {
      try {
        const { data } = await studentApi.get<{
          data?: { user?: StudentUser };
          user?: StudentUser;
        }>('/student/auth/me');
        const user = data.data?.user ?? data.user ?? null;
        if (active) {
          setStudent(user);
        }
      } catch {
        if (active) {
          setStudent(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void loadMe();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await studentApi.post<{
      data?: { user?: StudentUser };
      user?: StudentUser;
    }>('/student/auth/login', {
      email,
      passwordRaw: password,
    });
    const user = data.data?.user ?? data.user ?? null;
    setStudent(user);
  };

  const logout = async () => {
    try {
      await studentApi.post('/student/auth/logout');
    } catch {
      // ignore
    }
    setStudent(null);
    localStorage.removeItem('student_user');
    queryClient.clear();
  };

  return (
    <StudentAuthContext.Provider value={{ student, isLoading, login, logout }}>
      {children}
    </StudentAuthContext.Provider>
  );
}

export function StudentProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { student, isLoading } = useStudentAuth();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 animate-spin text-[#0C5A69]" />
      </div>
    );
  }
  if (!student) {
    return <Navigate to="/student/login" replace />;
  }
  return <>{children}</>;
}
