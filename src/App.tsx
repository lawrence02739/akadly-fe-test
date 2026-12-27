import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Login from "./features/auth/pages/Login";
import DashboardLayout from "./shared/layouts/DashboardLayout";
import CoursesDashboard from "./features/courses/pages/CoursesDashboard";
import BatchesDashboard from "./features/batches/pages/BatchesDashboard";
import CourseEditor from "./features/courses/pages/CourseEditor";
import CourseStructureBuilder from "./features/courses/pages/CourseStructureBuilder";
import LiveClassActivities from "./features/live-classes/pages/LiveClassActivities";
import CreateLiveClass from "./features/live-classes/pages/CreateLiveClass";
import { PartnerLiveRoomPage } from "./features/live-classes/pages/PartnerLiveRoomPage";
import QuizStudioPage from "./features/quizzes/pages/QuizStudioPage";
import TestStudioPage from "./features/tests/TestStudioPage";
import { TestDetailsPage } from "./features/tests/pages/TestDetailsPage";
import { TestQuestionsPage } from "./features/tests/pages/TestQuestionsPage";
import { TestSettingsPage } from "./features/tests/pages/TestSettingsPage";
import { TestReviewPage } from "./features/tests/pages/TestReviewPage";
import QuestionBankPage from "./features/questions/components/QuestionBankPage";
import FormsDashboard from "./features/form-builder/pages/FormsDashboard";
import { FormBuilderLayout } from "./features/form-builder/components/FormBuilderLayout";
import { PublicFormPage } from "./features/form-builder/components/PublicFormPage";
import BookInventoryDashboard from "./features/book-inventory/pages/BookInventoryDashboard";
import ManageOrdersPage from "./features/order-management/pages/ManageOrdersPage";
import CreateOrderPage from "./features/order-management/pages/CreateOrderPage";
import OrderDetailsPage from "./features/order-management/pages/OrderDetailsPage";
import StudentsPage from "./features/students/pages/StudentsPage";
import StudentFormPage from "./features/students/pages/StudentFormPage";
import CourierPartnersPage from "./features/courier-partners/pages/CourierPartnersPage";
import CourierPartnerFormPage from "./features/courier-partners/pages/CourierPartnerFormPage";
import StudentPortal from "./features/student-portal/StudentPortal";
import StudentOnboardingPage from "./features/student-portal/pages/StudentOnboardingPage";
import ReturnsIssuesPage from "./features/returns-issues/pages/ReturnsIssuesPage";
import AssignmentsDashboard from "./features/assignments/pages/AssignmentsDashboard";
import AssignmentEditor from "./features/assignments/pages/AssignmentEditor";
import { AnnouncementsList } from "./features/announcements/pages/AnnouncementsList";
import { AnnouncementForm } from "./features/announcements/pages/AnnouncementForm";
import { AnnouncementView } from "./features/announcements/pages/AnnouncementView";
import { QuestionInbox } from "./features/lesson-qa/pages/QuestionInbox";
import { QuestionDetail } from "./features/lesson-qa/pages/QuestionDetail";
import NotificationTemplatesPage from "./features/notification-templates/pages/NotificationTemplatesPage";
import NotificationTemplateEditorPage from "./features/notification-templates/pages/NotificationTemplateEditorPage";
import MediaLibraryPage from "./features/media-library/pages/MediaLibraryPage";
import MediaAssetDetailsPage from "./features/media-library/pages/MediaAssetDetailsPage";

import Signup from "./features/auth/pages/Signup";
import VerifyEmail from "./features/auth/pages/VerifyEmail";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";
import AuthCallback from "./features/auth/pages/AuthCallback";
import { OnboardingPage } from "./features/onboarding/pages/OnboardingPage";
import { OnboardingGate } from "./features/onboarding/components/OnboardingGate";
import WorkspacePage from "./shared/pages/WorkspacePage";
import UsersPage from "./features/users/pages/UsersPage";
import InstructorsPage from "./features/instructors/pages/InstructorsPage";
import AddInstructorPage from "./features/instructors/pages/AddInstructorPage";
import InstructorDetailsPage from "./features/instructors/pages/InstructorDetailsPage";
import InvitationSentPage from "./features/instructors/pages/InvitationSentPage";
import PaymentsPage from "./features/payments/pages/PaymentsPage";
import ReportsPage from "./features/reports/pages/ReportsPage";
import TicketsListPage from "./features/tickets/pages/TicketsListPage";
import TicketDetailsPage from "./features/tickets/pages/TicketDetailsPage";
import TenantTicketDetailsPage from "./features/tickets/pages/TenantTicketDetailsPage";
import TenantTicketsDashboardPage from "./features/tickets/pages/TenantTicketsDashboardPage";
import MyProfilePage from "./features/profile/pages/MyProfilePage";
import AccountSecurityPage from "./features/profile/pages/AccountSecurityPage";
import NotificationPreferencesPage from "./features/profile/pages/NotificationPreferencesPage";
import TeachingPreferencesPage from "./features/profile/pages/TeachingPreferencesPage";
import AccessRoute from "./shared/auth/AccessRoute";
import {
  AdminGuard,
  AdminSessionProvider,
} from "./features/admin/AdminSession";
import AdminLogin from "./features/admin/pages/AdminLogin";
import AdminTenants, {
  AdminTenantDetails,
} from "./features/admin/pages/AdminTenants";
import AdminLayout from "./features/admin/AdminLayout";
import AdminTenantConfigurationPage from "./features/admin/pages/AdminTenantConfigurationPage";
import AdminTeamManagement from "./features/admin/pages/AdminTeamManagement";
import AdminTeamInvitationAccept from "./features/admin/pages/AdminTeamInvitationAccept";
import AdminOrganizationDocumentSettings from "./features/admin/pages/AdminOrganizationDocumentSettings";
import AdminFeatureRequestsPage from "./features/admin/pages/AdminFeatureRequestsPage";
import AdminFeatureRequestSettingsPage from "./features/admin/pages/AdminFeatureRequestSettingsPage";
import FeatureRequestsPage from "./features/feature-requests/FeatureRequestsPage";
import FeatureRequestDetailPage from "./features/feature-requests/FeatureRequestDetailPage";
import FeatureRequestCreatePage from "./features/feature-requests/FeatureRequestCreatePage";

import AdminTicketsListPage from "./features/admin/pages/AdminTicketsListPage";
import AdminTicketsDashboardPage from "./features/admin/pages/AdminTicketsDashboardPage";
import {
  SubscriptionLayout,
  SubscriptionList,
  SubscriptionDetail,
  SubscriptionForm,
} from "./features/admin/pages/AdminSubscriptions";
import AdminAddons from "./features/admin/pages/AdminAddons";
import PlansPage from "./features/subscriptions/pages/PlansPage";
import {
  BarChart2,
  Calendar,
  ClipboardList,
  Home,
  MessageSquare,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/onboarding"
          element={
            <OnboardingGate>
              <OnboardingPage />
            </OnboardingGate>
          }
        />
        <Route
          path="/admin/team/invitations/accept"
          element={<AdminTeamInvitationAccept />}
        />
        <Route
          path="/admin"
          element={
            <AdminSessionProvider>
              <AdminGuard />
            </AdminSessionProvider>
          }
        >
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="tenants" replace />} />
            <Route path="tenants" element={<AdminTenants />} />
            <Route path="tenants/:id" element={<AdminTenantDetails />} />
            <Route path="subscriptions" element={<SubscriptionLayout />}>
              <Route index element={<SubscriptionList />} />
              <Route path="new" element={<SubscriptionForm />} />
              <Route path=":id" element={<SubscriptionDetail />} />
              <Route path=":id/edit" element={<SubscriptionForm edit />} />
            </Route>
            <Route path="addons" element={<AdminAddons />} />
            <Route path="team" element={<AdminTeamManagement />} />
            <Route
              path="settings/organization-documents"
              element={<AdminOrganizationDocumentSettings />}
            />
            <Route path="feature-requests" element={<AdminFeatureRequestsPage />} />
            <Route path="tenant-configuration" element={<AdminTenantConfigurationPage />} />
            <Route path="settings/feature-request-categories" element={<AdminFeatureRequestSettingsPage />} />
            <Route path="tickets" element={<AdminTicketsListPage />} />
            <Route
              path="tickets/dashboard"
              element={<AdminTicketsDashboardPage />}
            />
            <Route
              path="tickets/:ticketId"
              element={<TicketDetailsPage adminMode />}
            />
          </Route>
        </Route>
        <Route
          path="/admin/login"
          element={
            <AdminSessionProvider>
              <AdminLogin />
            </AdminSessionProvider>
          }
        />

        {/* Protected Routes (Static for now) */}
        <Route
          path="/partner"
          element={
            <OnboardingGate>
              <DashboardLayout />
            </OnboardingGate>
          }
        >
          <Route
            path="home"
            element={
              <AccessRoute anyOf={["dashboard:read"]}>
                <WorkspacePage
                  title="Home"
                  description="Your workspace overview and recent activity."
                  icon={Home}
                />
              </AccessRoute>
            }
          />
          <Route
            path="courses"
            element={
              <AccessRoute anyOf={["course:read", "course:manage"]}>
                <CoursesDashboard />
              </AccessRoute>
            }
          />
          <Route
            path="courses/create"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <CourseEditor />
              </AccessRoute>
            }
          />
          <Route
            path="batches"
            element={
              <AccessRoute anyOf={["course:read", "course:manage"]}>
                <BatchesDashboard />
              </AccessRoute>
            }
          />
          <Route
            path="live-classes"
            element={
              <AccessRoute anyOf={["live_class:read", "live_class:manage"]}>
                <LiveClassActivities />
              </AccessRoute>
            }
          />
          <Route
            path="live-classes/create"
            element={
              <AccessRoute anyOf={["live_class:manage"]}>
                <CreateLiveClass />
              </AccessRoute>
            }
          />
          <Route
            path="live-classes/:id/edit"
            element={
              <AccessRoute anyOf={["live_class:manage"]}>
                <CreateLiveClass />
              </AccessRoute>
            }
          />
          <Route
            path="live-classes/:id/room"
            element={
              <AccessRoute anyOf={["live_class:manage"]}>
                <PartnerLiveRoomPage />
              </AccessRoute>
            }
          />
          <Route
            path="media-library"
            element={
              <AccessRoute anyOf={["media:read", "media:manage"]}>
                <MediaLibraryPage />
              </AccessRoute>
            }
          />
          <Route
            path="media-library/:id"
            element={
              <AccessRoute anyOf={["media:read", "media:manage"]}>
                <MediaAssetDetailsPage />
              </AccessRoute>
            }
          />
          <Route
            path="assignments"
            element={
              <AccessRoute anyOf={["assignment:read", "assignment:manage"]}>
                <AssignmentsDashboard />
              </AccessRoute>
            }
          />
          <Route
            path="assignments/create"
            element={
              <AccessRoute anyOf={["assignment:manage"]}>
                <AssignmentEditor />
              </AccessRoute>
            }
          />
          <Route
            path="assignments/:id/edit"
            element={
              <AccessRoute anyOf={["assignment:manage"]}>
                <AssignmentEditor />
              </AccessRoute>
            }
          />
          <Route
            path="forms"
            element={
              <AccessRoute anyOf={["form:read", "form:manage"]}>
                <FormsDashboard />
              </AccessRoute>
            }
          />
          <Route
            path="forms/create"
            element={
              <AccessRoute anyOf={["form:manage"]}>
                <FormBuilderLayout />
              </AccessRoute>
            }
          />
          <Route
            path="forms/:formId/edit"
            element={
              <AccessRoute anyOf={["form:read", "form:manage"]}>
                <FormBuilderLayout />
              </AccessRoute>
            }
          />
          <Route
            path="books"
            element={
              <AccessRoute anyOf={["book:read", "book:manage"]}>
                <BookInventoryDashboard />
              </AccessRoute>
            }
          />
          <Route
            path="orders"
            element={
              <AccessRoute anyOf={["order:read", "order:manage"]}>
                <ManageOrdersPage />
              </AccessRoute>
            }
          />
          <Route
            path="orders/new"
            element={
              <AccessRoute anyOf={["order:manage"]}>
                <CreateOrderPage />
              </AccessRoute>
            }
          />
          <Route
            path="orders/:id"
            element={
              <AccessRoute anyOf={["order:read", "order:manage"]}>
                <OrderDetailsPage />
              </AccessRoute>
            }
          />
          {/* Students */}
          <Route
            path="students"
            element={
              <AccessRoute anyOf={["student:read", "student:manage"]}>
                <StudentsPage />
              </AccessRoute>
            }
          />
          <Route
            path="students/new"
            element={
              <AccessRoute anyOf={["student:manage"]}>
                <StudentFormPage />
              </AccessRoute>
            }
          />
          <Route
            path="students/:id"
            element={
              <AccessRoute anyOf={["student:read", "student:manage"]}>
                <StudentFormPage />
              </AccessRoute>
            }
          />
          <Route
            path="students/:id/edit"
            element={
              <AccessRoute anyOf={["student:manage"]}>
                <StudentFormPage />
              </AccessRoute>
            }
          />
          {/* Courier Partners */}
          <Route
            path="courier-partners"
            element={
              <AccessRoute anyOf={["courier:read", "courier:manage"]}>
                <CourierPartnersPage />
              </AccessRoute>
            }
          />
          <Route
            path="courier-partners/new"
            element={
              <AccessRoute anyOf={["courier:manage"]}>
                <CourierPartnerFormPage />
              </AccessRoute>
            }
          />
          <Route
            path="courier-partners/:id/edit"
            element={
              <AccessRoute anyOf={["courier:manage"]}>
                <CourierPartnerFormPage />
              </AccessRoute>
            }
          />
          {/* Returns & Issues */}
          <Route
            path="returns-issues"
            element={
              <AccessRoute anyOf={["return:read", "return:manage"]}>
                <ReturnsIssuesPage />
              </AccessRoute>
            }
          />
          <Route
            path="courses/:courseId/edit"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <CourseEditor />
              </AccessRoute>
            }
          />
          <Route
            path="courses/:courseId/structure"
            element={
              <AccessRoute anyOf={["curriculum:read", "curriculum:manage"]}>
                <CourseStructureBuilder />
              </AccessRoute>
            }
          />
          <Route
            path="users"
            element={
              <AccessRoute anyOf={["member:read"]}>
                <UsersPage />
              </AccessRoute>
            }
          />
          <Route path="team" element={<Navigate to="/partner/users" replace />} />
          {/* Instructors */}
          <Route
            path="instructors"
            element={
              <AccessRoute anyOf={["instructor:read", "instructor:manage"]}>
                <InstructorsPage />
              </AccessRoute>
            }
          />
          <Route
            path="instructors/new"
            element={
              <AccessRoute anyOf={["instructor:manage"]}>
                <AddInstructorPage />
              </AccessRoute>
            }
          />
          <Route
            path="instructors/:id"
            element={
              <AccessRoute anyOf={["instructor:read", "instructor:manage"]}>
                <InstructorDetailsPage />
              </AccessRoute>
            }
          />
          <Route
            path="instructors/:id/edit"
            element={
              <AccessRoute anyOf={["instructor:manage"]}>
                <AddInstructorPage editMode />
              </AccessRoute>
            }
          />
          <Route
            path="instructors/:id/invitation-sent"
            element={
              <AccessRoute anyOf={["instructor:manage"]}>
                <InvitationSentPage />
              </AccessRoute>
            }
          />
          <Route path="subscriptions" element={<PlansPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="tickets" element={<TicketsListPage />} />
          <Route
            path="tickets/dashboard"
            element={<TenantTicketsDashboardPage />}
          />
          <Route path="feature-requests" element={<FeatureRequestsPage />} />
          <Route path="feature-requests/new" element={<FeatureRequestCreatePage />} />
          <Route path="feature-requests/:id" element={<FeatureRequestDetailPage />} />
          <Route path="profile" element={<Navigate to="settings/profile" replace />} />
          <Route path="settings/profile" element={<MyProfilePage />} />
          <Route path="settings/account-security" element={<AccountSecurityPage />} />
          <Route path="settings/notifications" element={<NotificationPreferencesPage />} />
          <Route path="settings/teaching" element={<TeachingPreferencesPage />} />
          <Route
            path="tickets/:ticketId"
            element={<TenantTicketDetailsPage />}
          />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="quiz-studio" element={<QuizStudioPage />} />
          <Route path="test-studio" element={<TestStudioPage />} />
          <Route path="test-studio/new" element={<TestDetailsPage />} />
          <Route path="test-studio/:testId/details" element={<TestDetailsPage />} />
          <Route path="test-studio/:testId/questions" element={<TestQuestionsPage />} />
          <Route path="test-studio/:testId/settings" element={<TestSettingsPage />} />
          <Route path="test-studio/:testId/review" element={<TestReviewPage />} />
          <Route path="question-bank" element={<QuestionBankPage />} />
          <Route
            path="tasks"
            element={
              <AccessRoute anyOf={["task:read", "task:manage"]}>
                <WorkspacePage
                  title="Tasks"
                  description="Track assignments and work that needs attention."
                  icon={ClipboardList}
                />
              </AccessRoute>
            }
          />
          <Route
            path="calendar"
            element={
              <AccessRoute anyOf={["calendar:read", "calendar:manage"]}>
                <WorkspacePage
                  title="Calendar"
                  description="View classes, deadlines, and upcoming events."
                  icon={Calendar}
                />
              </AccessRoute>
            }
          />
          <Route
            path="analytics"
            element={
              <AccessRoute anyOf={["analytics:read"]}>
                <WorkspacePage
                  title="Analytics"
                  description="Review course performance and learner engagement."
                  icon={BarChart2}
                />
              </AccessRoute>
            }
          />
          <Route
            path="announcements"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <AnnouncementsList />
              </AccessRoute>
            }
          />
          <Route
            path="announcements/new"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <AnnouncementForm />
              </AccessRoute>
            }
          />
          <Route
            path="announcements/:id"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <AnnouncementView />
              </AccessRoute>
            }
          />
          <Route
            path="announcements/:id/edit"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <AnnouncementForm />
              </AccessRoute>
            }
          />
          <Route
            path="qa"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <QuestionInbox />
              </AccessRoute>
            }
          />
          <Route
            path="qa/:id"
            element={
              <AccessRoute anyOf={["course:manage"]}>
                <QuestionDetail />
              </AccessRoute>
            }
          />
          <Route
            path="messages"
            element={
              <AccessRoute
                anyOf={["message:read", "message:send", "message:manage"]}
              >
                <WorkspacePage
                  title="Messages"
                  description="Read and manage workspace conversations."
                  icon={MessageSquare}
                />
              </AccessRoute>
            }
          />
          {/* Notifications */}
          <Route
            path="notifications"
            element={
              <AccessRoute anyOf={["notification:read", "notification:manage", "notification:publish"]}>
                <NotificationTemplatesPage />
              </AccessRoute>
            }
          />
          <Route
            path="notifications/templates/new"
            element={
              <AccessRoute anyOf={["notification:manage"]}>
                <NotificationTemplateEditorPage />
              </AccessRoute>
            }
          />
          <Route
            path="notifications/templates/:id"
            element={
              <AccessRoute anyOf={["notification:read", "notification:manage", "notification:publish"]}>
                <NotificationTemplateEditorPage />
              </AccessRoute>
            }
          />
          <Route
            path="search"
            element={
              <AccessRoute anyOf={["search:use"]}>
                <WorkspacePage
                  title="Search"
                  description="Search across your workspace, courses, and users."
                  icon={Search}
                />
              </AccessRoute>
            }
          />
          <Route
            path="ai-assistant"
            element={
              <AccessRoute anyOf={["ai:use", "ai:manage"]}>
                <WorkspacePage
                  title="AI Assistant"
                  description="Create and refine learning content with AI."
                  icon={Sparkles}
                />
              </AccessRoute>
            }
          />
          <Route
            path="settings"
            element={
              <AccessRoute anyOf={["settings:read", "settings:manage"]}>
                <WorkspacePage
                  title="Settings"
                  description="Configure your workspace and account preferences."
                  icon={Settings}
                />
              </AccessRoute>
            }
          />
          <Route index element={<Navigate to="home" replace />} />
          <Route path="*" element={<Navigate to="/partner/home" replace />} />
        </Route>

        {/* Redirect Root to Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/settings" element={<Navigate to="/partner/settings/profile" replace />} />
        <Route path="/settings/*" element={<Navigate to="/partner/settings/profile" replace />} />
        <Route path="/f/:id" element={<PublicFormPage />} />

        {/* ── Student Portal ─────────────────────────────────────────────── */}
        <Route path="/student/accept-invite" element={<StudentOnboardingPage />} />
        <Route path="/student/onboarding" element={<StudentOnboardingPage />} />
        <Route path="/student/*" element={<StudentPortal />} />
      </Routes>
    </Router>
  );
}

export default App;
