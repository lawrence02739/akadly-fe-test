import axios, { type AxiosRequestConfig } from 'axios';

const STUDENT_API_BASE =
  (import.meta as { env?: { VITE_API_BASE_URL?: string } }).env
    ?.VITE_API_BASE_URL ?? 'http://localhost:3000/api';

export const studentApi = axios.create({
  baseURL: STUDENT_API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

const PUBLIC_STUDENT_PATHS = [
  '/student/login',
  '/student/forgot-password',
  '/student/reset-password',
  '/student/accept-invite',
];

const SKIP_REFRESH_AUTH_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/reset-password',
];

let refreshPromise: Promise<void> | null = null;

interface RetryableConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

studentApi.interceptors.response.use(
  (res) => res,
  async (error: {
    response?: { status?: number };
    config?: RetryableConfig;
  }) => {
    const status = error.response?.status;
    const originalConfig = error.config;
    const url = originalConfig?.url ?? '';

    const shouldSkip = SKIP_REFRESH_AUTH_PATHS.some((p) => url.includes(p));

    if (status === 401 && originalConfig && !originalConfig._retry && !shouldSkip) {
      originalConfig._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = studentApi
            .post('/student/auth/refresh')
            .then(() => undefined)
            .finally(() => {
              refreshPromise = null;
            });
        }
        await refreshPromise;
        return studentApi(originalConfig);
      } catch {
        localStorage.removeItem('student_user');
        const currentPath = window.location.pathname;
        const isPublicPage = PUBLIC_STUDENT_PATHS.some((p) =>
          currentPath.startsWith(p),
        );
        if (!isPublicPage) {
          window.location.href = '/student/login';
        }
      }
    }

    return Promise.reject(error);
  },
);
