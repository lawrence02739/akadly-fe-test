import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { GraduationCap } from 'lucide-react';
import { API_BASE_URL } from '../../../shared/api/config';

const studentInviteApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

interface InviteStudent {
  id: string;
  fullName: string;
  email: string;
  courseTitle?: string;
}

export default function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token')?.trim() || '';

  const [loading, setLoading] = useState(true);
  const [invalid, setInvalid] = useState(!token);
  const [student, setStudent] = useState<InviteStudent | null>(null);
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setInvalid(true);
      return;
    }

    let cancelled = false;
    studentInviteApi
      .get('/student/onboarding/invite', { params: { token } })
      .then(({ data }) => {
        if (cancelled) return;
        const payload = data?.data ?? data;
        if (!payload?.valid || !payload?.student) {
          setInvalid(true);
          return;
        }
        setStudent(payload.student);
        setFullName(payload.student.fullName ?? '');
      })
      .catch(() => {
        if (!cancelled) setInvalid(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await studentInviteApi.post('/student/onboarding/claim', {
        token,
        password,
        fullName: fullName.trim() || undefined,
      });
      const payload = data?.data ?? data;
      const status = payload?.onboarding?.status;
      if (status && status !== 'COMPLETED') {
        navigate('/student/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (err: any) {
      if (err?.response?.status === 400) {
        setInvalid(true);
      } else {
        const msg = err?.response?.data?.message || 'Unable to activate account.';
        setError(Array.isArray(msg) ? msg.join(', ') : msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 ring-1 ring-white/20">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Accept Invitation</h1>
          <p className="text-white/60 text-sm mt-1">
            Set your password to access your student portal
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {loading ? (
            <p className="text-center text-slate-500 text-sm">Verifying invitation...</p>
          ) : invalid ? (
            <div className="text-center space-y-4">
              <p className="text-red-600 text-sm font-medium">
                This link is invalid or has expired.
              </p>
              <Link
                to="/student/login"
                className="inline-block text-sm font-semibold text-primary-600 hover:underline"
              >
                Back to student login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {student && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700">
                  <div className="font-semibold">{student.email}</div>
                  {student.courseTitle && (
                    <div className="text-slate-500 text-xs mt-0.5">
                      Course: {student.courseTitle}
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password (min 8 characters)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  minLength={8}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-colors disabled:opacity-60"
              >
                {submitting ? 'Activating...' : 'Set Password & Continue'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
