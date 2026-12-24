import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Home,
  BookOpen,
  Video,
  Bell,
  MessageSquare,
  Package,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import { useStudentAuth } from '../auth/StudentAuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/student/dashboard', label: 'Dashboard', icon: Home },
  { to: '/student/courses', label: 'My Courses', icon: GraduationCap },
  { to: '/student/cohorts', label: 'Cohorts', icon: BookOpen },
  { to: '/student/live', label: 'Live', icon: Video },
  { to: '/student/announcements', label: 'Announcements', icon: Bell },
  { to: '/student/qa', label: 'Q&A', icon: MessageSquare },
  { to: '/student/orders', label: 'Orders', icon: Package },
  { to: '/student/issues', label: 'Issues', icon: AlertCircle },
];

export function StudentLayout({ children }: { children: React.ReactNode }) {
  const { student, logout } = useStudentAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/student/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Narrow icon sidebar */}
      <aside className="sticky top-0 flex h-screen w-16 shrink-0 flex-col items-center justify-between border-r border-slate-200 bg-white py-4">
        <div className="flex flex-col items-center gap-6">
          <Link
            to="/student/dashboard"
            aria-label="Akadly"
            title="Akadly"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0C5A69] text-white"
          >
            <GraduationCap className="h-5 w-5" />
          </Link>

          <nav className="flex flex-col items-center gap-2" aria-label="Student navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  aria-label={item.label}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                    active
                      ? 'bg-[#0C5A69]/10 text-[#0C5A69]'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          <span className="text-sm font-bold tracking-tight text-[#0C5A69]">
            Akadly
          </span>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-900">
                {student?.name || student?.email}
              </p>
              <p className="text-xs text-slate-500">Student</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0C5A69]/10 text-xs font-semibold text-[#0C5A69]">
              {(student?.name || student?.email || 'S').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
