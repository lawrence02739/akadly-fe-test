import {
  Home,
  Book,
  Users,
  ClipboardList,
  Calendar,
  BarChart2,
  MessageSquare,
  Search,
  Sparkles,
  Settings,
  HelpCircle,
  FileText,
  BookOpen,
  Package,
  CreditCard,
  ChartNoAxesCombined,
  Ticket,
  Lightbulb,
  UserRound,
  GraduationCap,
  Truck,
  RotateCcw,
  Megaphone,
  MessageCircle,
  Bell,
  Presentation,
  Film,
  Video,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";
import { isPartnerModuleAvailable, useWorkspaceModules } from "../auth/WorkspaceModulesContext";

const navItems = [
  { icon: Home, label: "Home", path: "/partner/home", permissions: [] },
  {
    icon: ChartNoAxesCombined,
    label: "Reports",
    path: "/partner/reports",
    permissions: [],
  },
  {
    icon: Ticket,
    label: "Tickets",
    path: "/partner/tickets",
    permissions: [],
  },
  { icon: Lightbulb, label: "Feature requests", path: "/partner/feature-requests", permissions: [] },
  { icon: UserRound, label: "My profile", path: "/partner/settings/profile", permissions: [] },
  {
    icon: GraduationCap,
    label: "Students",
    path: "/partner/students",
    permissions: ["student:read", "student:manage"],
  },
  {
    icon: Truck,
    label: "Courier Partners",
    path: "/partner/courier-partners",
    permissions: ["courier:read", "courier:manage"],
  },
  {
    icon: Book,
    label: "Courses",
    path: "/partner/courses",
    permissions: ["course:read", "course:manage"],
  },
  {
    icon: Film,
    label: "Media Library",
    path: "/partner/media-library",
    permissions: ["media:read", "media:manage"],
  },
  {
    icon: Users,
    label: "Batches & Cohorts",
    path: "/partner/batches",
    permissions: ["course:read", "course:manage"],
  },
  {
    icon: Video,
    label: "Live Classes",
    path: "/partner/live-classes",
    permissions: ["live_class:read", "live_class:manage"],
  },
  {
    icon: FileText,
    label: "Assignments",
    path: "/partner/assignments",
    permissions: ["assignment:read", "assignment:manage"],
  },
  {
    icon: FileText,
    label: "Forms",
    path: "/partner/forms",
    permissions: [],
  },
  {
    icon: BookOpen,
    label: "Books",
    path: "/partner/books",
    permissions: ["book:read", "book:manage"],
  },
  {
    icon: Package,
    label: "Orders",
    path: "/partner/orders",
    permissions: ["order:read", "order:manage"],
  },
  {
    icon: RotateCcw,
    label: "Returns & Issues",
    path: "/partner/returns-issues",
    permissions: ["return:read", "return:manage"],
  },
  {
    icon: Users,
    label: "Users",
    path: "/partner/users",
    permissions: ["member:read"],
  },
  {
    icon: Presentation,
    label: "Instructors",
    path: "/partner/instructors",
    permissions: ["instructor:read"],
  },
  {
    icon: CreditCard,
    label: "Subscriptions",
    path: "/partner/subscriptions",
    permissions: [],
  },
  {
    icon: ClipboardList,
    label: "Tasks",
    path: "/partner/tasks",
    permissions: ["task:read", "task:manage"],
  },
  {
    icon: Calendar,
    label: "Calendar",
    path: "/partner/calendar",
    permissions: ["calendar:read", "calendar:manage"],
  },
  {
    icon: HelpCircle,
    label: "Quiz Studio",
    path: "/partner/quiz-studio",
    permissions: [],
  },
  {
    icon: FileText,
    label: "Test Studio",
    path: "/partner/test-studio",
    permissions: [],
  },
  {
    icon: BookOpen,
    label: "Question Bank",
    path: "/partner/question-bank",
    permissions: [],
  },
  {
    icon: BarChart2,
    label: "Analytics",
    path: "/partner/analytics",
    permissions: ["analytics:read"],
  },
  {
    icon: Megaphone,
    label: "Announcements",
    path: "/partner/announcements",
    permissions: [],
  },
  {
    icon: Bell,
    label: "Notifications",
    path: "/partner/notifications",
    permissions: [],
  },
  // {
  //   icon: FileText,
  //   label: "Notification Templates",
  //   path: "/partner/notifications/templates",
  //   permissions: [],
  // },
  {
    icon: MessageCircle,
    label: "Lesson Q&A",
    path: "/partner/qa",
    permissions: [],
  },
  {
    icon: MessageSquare,
    label: "Messages",
    path: "/partner/messages",
    permissions: ["message:read", "message:send", "message:manage"],
  },
  {
    icon: CreditCard,
    label: "Payments",
    path: "/partner/payments",
    permissions: [],
  },
];

const STORAGE_KEY = "partner-sidebar-expanded";

export default function Sidebar() {
  const modules = useWorkspaceModules();
  const user = useSelector((state: RootState) => state.auth.user);
  const [expanded, setExpanded] = useState<boolean>(
    () => typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY) === "true",
  );

  const toggleExpanded = (): void => {
    setExpanded((prev) => {
      localStorage.setItem(STORAGE_KEY, String(!prev));
      return !prev;
    });
  };

  const granted = new Set(user?.permissions ?? []);
  const visibleItems = navItems.filter(
    (item) =>
      isPartnerModuleAvailable(modules, item.path) &&
      (user?.isOwner ||
        !item.permissions ||
        item.permissions.length === 0 ||
        item.permissions.some((permission) => granted.has(permission))),
  );

  const itemLayout = expanded
    ? "w-10 justify-center md:w-full md:justify-start md:gap-3 md:px-3"
    : "w-10 justify-center";

  const linkClass =
    (activeClass: string, idleClass: string) =>
    ({ isActive }: { isActive: boolean }): string =>
      `flex h-10 shrink-0 items-center rounded-xl transition-all ${itemLayout} ${isActive ? activeClass : idleClass}`;

  const defaultLink = linkClass(
    "bg-primary-800 text-white shadow-md",
    "text-slate-400 hover:bg-slate-100 hover:text-slate-600",
  );

  const label = (text: string) =>
    expanded ? (
      <span className="hidden truncate text-sm font-medium md:inline">{text}</span>
    ) : null;

  return (
    <aside
      className={`order-2 flex h-16 w-full shrink-0 items-center border-t border-slate-200 bg-sidebar px-3 py-2 transition-[width] duration-200 md:order-none md:h-full md:flex-col md:border-r md:border-t-0 md:px-0 md:py-6 ${
        expanded ? "md:w-60" : "md:w-20"
      }`}
    >
      {/* Logo + toggle */}
      <div
        className={`mb-6 hidden w-full shrink-0 items-center md:flex ${
          expanded ? "justify-between px-4" : "flex-col gap-3"
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-800">
          <span className="text-white font-bold text-lg">A</span>
        </div>
        <button
          type="button"
          onClick={toggleExpanded}
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={expanded}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          {expanded ? (
            <ChevronsLeft className="h-5 w-5" strokeWidth={2.5} />
          ) : (
            <ChevronsRight className="h-5 w-5" strokeWidth={2.5} />
          )}
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex h-full w-full min-w-0 items-center gap-2 overflow-x-auto px-1 [scrollbar-width:none] md:min-h-0 md:flex-1 md:flex-col md:gap-3 md:overflow-x-hidden md:overflow-y-auto md:px-2 md:pb-3">
        {visibleItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={defaultLink}
            title={expanded ? undefined : item.label}
          >
            <item.icon className="w-5 h-5 shrink-0" strokeWidth={2.5} />
            {label(item.label)}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="mt-auto hidden w-full flex-col items-center gap-3 px-2 pt-3 md:flex">
        {modules?.includes("search") && (user?.isOwner || granted.has("search:use")) && (
          <NavLink to="/partner/search" title={expanded ? undefined : "Search"} className={defaultLink}>
            <Search className="w-5 h-5 shrink-0" strokeWidth={2.5} />
            {label("Search")}
          </NavLink>
        )}
        {modules?.includes("ai") &&
          (user?.isOwner || granted.has("ai:use") || granted.has("ai:manage")) && (
            <NavLink
              to="/partner/ai-assistant"
              title={expanded ? undefined : "AI Assistant"}
              className={linkClass(
                "bg-accent-500 text-white shadow-md",
                "text-accent-500 hover:bg-accent-50",
              )}
            >
              <Sparkles className="w-5 h-5 shrink-0" strokeWidth={2.5} />
              {label("AI Assistant")}
            </NavLink>
          )}
        <NavLink
          to="/partner/settings/profile"
          title={expanded ? undefined : "Settings"}
          className={defaultLink}
        >
          <Settings className="w-5 h-5 shrink-0" strokeWidth={2.5} />
          {label("Settings")}
        </NavLink>
      </div>
    </aside>
  );
}
