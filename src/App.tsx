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
import LiveClassActivities from "./features/live-classes/pages/LiveClassActivities";
import CreateLiveClass from "./features/live-classes/pages/CreateLiveClass";
import { PartnerLiveRoomPage } from "./features/live-classes/pages/PartnerLiveRoomPage";
import MediaLibraryPage from "./features/media-library/pages/MediaLibraryPage";
import MediaAssetDetailsPage from "./features/media-library/pages/MediaAssetDetailsPage";
import AssignmentsDashboard from "./features/assignments/pages/AssignmentsDashboard";
import AssignmentEditor from "./features/assignments/pages/AssignmentEditor";
import UsersPage from "./features/users/pages/UsersPage";
import InstructorsPage from "./features/instructors/pages/InstructorsPage";
import AddInstructorPage from "./features/instructors/pages/AddInstructorPage";
import InstructorDetailsPage from "./features/instructors/pages/InstructorDetailsPage";
import InvitationSentPage from "./features/instructors/pages/InvitationSentPage";
import { AnnouncementsList } from "./features/announcements/pages/AnnouncementsList";
import { AnnouncementForm } from "./features/announcements/pages/AnnouncementForm";
import { AnnouncementView } from "./features/announcements/pages/AnnouncementView";
import { QuestionInbox } from "./features/lesson-qa/pages/QuestionInbox";
import { QuestionDetail } from "./features/lesson-qa/pages/QuestionDetail";
import NotificationTemplatesPage from "./features/notification-templates/pages/NotificationTemplatesPage";
import NotificationTemplateEditorPage from "./features/notification-templates/pages/NotificationTemplateEditorPage";
import CourseEditor from "./features/courses/pages/CourseEditor";
import CourseStructureBuilder from "./features/courses/pages/CourseStructureBuilder";
import QuizStudioPage from "./features/quizzes/pages/QuizStudioPage";
import TestStudioPage from "./features/tests/TestStudioPage";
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
import ReturnsIssuesPage from "./features/returns-issues/pages/ReturnsIssuesPage";

import Signup from "./features/auth/pages/Signup";
import VerifyEmail from "./features/auth/pages/VerifyEmail";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";
import AuthCallback from "./features/auth/pages/AuthCallback";
import WorkspacePage from "./shared/pages/WorkspacePage";
import PaymentsPage from "./features/payments/pages/PaymentsPage";
import ReportsPage from "./features/reports/pages/ReportsPage";
import TicketsListPage from "./features/tickets/pages/TicketsListPage";
import TicketDetailsPage from "./features/tickets/pages/TicketDetailsPage";
import TenantTicketDetailsPage from "./features/tickets/pages/TenantTicketDetailsPage";
import TenantTicketsDashboardPage from "./features/tickets/pages/TenantTicketsDashboardPage";
import MyProfilePage from "./features/profile/pages/MyProfilePage";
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
import { PortalProvider, usePortal } from "./shared/portal/PortalProvider";
import {
  PortalLoading,
  PortalNotFound,
  PortalUnavailable,
  PortalError,
} from "./shared/portal/PortalScreens";


function PortalRoutes() {
  const portal = usePortal();

  if (portal.status === 'loading') return <PortalLoading />;
  if (portal.status === 'notfound') return <PortalNotFound />;
  if (portal.status === 'unavailable') return <PortalUnavailable />;
  if (portal.status === 'error') return <PortalError retry={portal.retry} />;

  const isAdmin = portal.kind === 'admin';
  const isTenant = portal.kind === 'tenant';
  const isRoot = portal.kind === 'root';

  return (
    <Routes>
      {/* Ã¢â€â‚¬Ã¢â€â‚¬ ADMIN PORTAL Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */}
      {isAdmin && (
        <>
          <Route
            path="/admin/team/invitations/accept"
            element={<AdminTeamInvitationAccept />}
          />
          <Route
            path="/admin/login"
            element={
              <AdminSessionProvider>
                <AdminLogin />
              </AdminSessionProvider>
            }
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
              <Route path="team" element={<AdminTeamManagement />} />
              <Route
                path="settings/organization-documents"
                element={<AdminOrganizationDocumentSettings />}
              />
              <Route path="feature-requests" element={<AdminFeatureRequestsPage />} />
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
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </>
      )}

      {/* Ã¢â€â‚¬Ã¢â€â‚¬ TENANT PORTAL (partner + student) Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */}
      {isTenant && (
        <>
          {/* Public tenant routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/f/:id" element={<PublicFormPage />} />

          {/* Partner protected routes */}
          <Route path="/partner" element={<DashboardLayout />}>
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
              path="students/:id/edit"
              element={
                <AccessRoute anyOf={["student:manage"]}>
                  <StudentFormPage />
                </AccessRoute>
              }
            />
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
            <Route path="subscriptions" element={<PlansPage />} />
            <Route path="batches" element={<BatchesDashboard />} />
            <Route path="live-classes" element={<LiveClassActivities />} />
            <Route path="live-classes/create" element={<CreateLiveClass />} />
            <Route path="live-classes/:id/edit" element={<CreateLiveClass />} />
            <Route path="live-classes/:id/room" element={<PartnerLiveRoomPage />} />
            <Route path="media-library" element={<MediaLibraryPage />} />
            <Route path="media-library/:id" element={<MediaAssetDetailsPage />} />
            <Route path="assignments" element={<AssignmentsDashboard />} />
            <Route path="assignments/create" element={<AssignmentEditor />} />
            <Route path="assignments/:id/edit" element={<AssignmentEditor />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="instructors" element={<InstructorsPage />} />
            <Route path="instructors/new" element={<AddInstructorPage />} />
            <Route path="instructors/:id" element={<InstructorDetailsPage />} />
            <Route path="instructors/:id/edit" element={<AddInstructorPage />} />
            <Route path="instructors/:id/invitation-sent" element={<InvitationSentPage />} />
            <Route path="announcements" element={<AnnouncementsList />} />
            <Route path="announcements/new" element={<AnnouncementForm />} />
            <Route path="announcements/:id" element={<AnnouncementView />} />
            <Route path="announcements/:id/edit" element={<AnnouncementForm />} />
            <Route path="qa" element={<QuestionInbox />} />
            <Route path="qa/:id" element={<QuestionDetail />} />
            <Route path="notifications/templates" element={<NotificationTemplatesPage />} />
            <Route path="notifications/templates/new" element={<NotificationTemplateEditorPage />} />
            <Route path="notifications/templates/:id" element={<NotificationTemplateEditorPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="tickets" element={<TicketsListPage />} />
            <Route
              path="tickets/dashboard"
              element={<TenantTicketsDashboardPage />}
            />
            <Route path="feature-requests" element={<FeatureRequestsPage />} />
            <Route path="feature-requests/new" element={<FeatureRequestCreatePage />} />
            <Route path="feature-requests/:id" element={<FeatureRequestDetailPage />} />
            <Route path="profile" element={<MyProfilePage />} />
            <Route
              path="tickets/:ticketId"
              element={<TenantTicketDetailsPage />}
            />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="quiz-studio" element={<QuizStudioPage />} />
            <Route path="test-studio" element={<TestStudioPage />} />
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
            <Route index element={<Navigate to="/partner/home" replace />} />
            <Route path="*" element={<Navigate to="/partner/home" replace />} />
          </Route>

          {/* Student portal */}
          <Route path="/student/*" element={<StudentPortal />} />

          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}

      {/* Ã¢â€â‚¬Ã¢â€â‚¬ ROOT PORTAL (same as tenant Ã¢â‚¬â€ dev / main-site entry) Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ */}
      {isRoot && (
        <>
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/f/:id" element={<PublicFormPage />} />
          <Route path="/student/*" element={<StudentPortal />} />
          {/* Admin is also reachable from root in dev */}
          <Route
            path="/admin/team/invitations/accept"
            element={<AdminTeamInvitationAccept />}
          />
          <Route
            path="/admin/login"
            element={
              <AdminSessionProvider>
                <AdminLogin />
              </AdminSessionProvider>
            }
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
              <Route path="team" element={<AdminTeamManagement />} />
              <Route
                path="settings/organization-documents"
                element={<AdminOrganizationDocumentSettings />}
              />
              <Route path="feature-requests" element={<AdminFeatureRequestsPage />} />
              <Route path="settings/feature-request-categories" element={<AdminFeatureRequestSettingsPage />} />
              <Route path="tickets" element={<AdminTicketsListPage />} />
              <Route path="tickets/dashboard" element={<AdminTicketsDashboardPage />} />
              <Route path="tickets/:ticketId" element={<TicketDetailsPage adminMode />} />
            </Route>
          </Route>
          {/* Partner dashboard */}
          <Route path="/partner" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/partner/home" replace />} />
            <Route path="home" element={<AccessRoute anyOf={["dashboard:read"]}><WorkspacePage title="Home" description="Your workspace overview and recent activity." icon={Home} /></AccessRoute>} />
            <Route path="courses" element={<AccessRoute anyOf={["course:read", "course:manage"]}><CoursesDashboard /></AccessRoute>} />
            <Route path="courses/create" element={<AccessRoute anyOf={["course:manage"]}><CourseEditor /></AccessRoute>} />
            <Route path="courses/:courseId/edit" element={<AccessRoute anyOf={["course:manage"]}><CourseEditor /></AccessRoute>} />
            <Route path="courses/:courseId/structure" element={<AccessRoute anyOf={["curriculum:read", "curriculum:manage"]}><CourseStructureBuilder /></AccessRoute>} />
            <Route path="forms" element={<AccessRoute anyOf={["form:read", "form:manage"]}><FormsDashboard /></AccessRoute>} />
            <Route path="forms/create" element={<AccessRoute anyOf={["form:manage"]}><FormBuilderLayout /></AccessRoute>} />
            <Route path="forms/:formId/edit" element={<AccessRoute anyOf={["form:read", "form:manage"]}><FormBuilderLayout /></AccessRoute>} />
            <Route path="books" element={<AccessRoute anyOf={["book:read", "book:manage"]}><BookInventoryDashboard /></AccessRoute>} />
            <Route path="orders" element={<AccessRoute anyOf={["order:read", "order:manage"]}><ManageOrdersPage /></AccessRoute>} />
            <Route path="orders/new" element={<AccessRoute anyOf={["order:manage"]}><CreateOrderPage /></AccessRoute>} />
            <Route path="orders/:id" element={<AccessRoute anyOf={["order:read", "order:manage"]}><OrderDetailsPage /></AccessRoute>} />
            <Route path="students" element={<AccessRoute anyOf={["student:read", "student:manage"]}><StudentsPage /></AccessRoute>} />
            <Route path="students/new" element={<AccessRoute anyOf={["student:manage"]}><StudentFormPage /></AccessRoute>} />
            <Route path="students/:id/edit" element={<AccessRoute anyOf={["student:manage"]}><StudentFormPage /></AccessRoute>} />
            <Route path="courier-partners" element={<AccessRoute anyOf={["courier:read", "courier:manage"]}><CourierPartnersPage /></AccessRoute>} />
            <Route path="courier-partners/new" element={<AccessRoute anyOf={["courier:manage"]}><CourierPartnerFormPage /></AccessRoute>} />
            <Route path="courier-partners/:id/edit" element={<AccessRoute anyOf={["courier:manage"]}><CourierPartnerFormPage /></AccessRoute>} />
            <Route path="returns-issues" element={<AccessRoute anyOf={["return:read", "return:manage"]}><ReturnsIssuesPage /></AccessRoute>} />
            <Route path="subscriptions" element={<PlansPage />} />
            <Route path="batches" element={<BatchesDashboard />} />
            <Route path="live-classes" element={<LiveClassActivities />} />
            <Route path="live-classes/create" element={<CreateLiveClass />} />
            <Route path="live-classes/:id/edit" element={<CreateLiveClass />} />
            <Route path="live-classes/:id/room" element={<PartnerLiveRoomPage />} />
            <Route path="media-library" element={<MediaLibraryPage />} />
            <Route path="media-library/:id" element={<MediaAssetDetailsPage />} />
            <Route path="assignments" element={<AssignmentsDashboard />} />
            <Route path="assignments/create" element={<AssignmentEditor />} />
            <Route path="assignments/:id/edit" element={<AssignmentEditor />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="instructors" element={<InstructorsPage />} />
            <Route path="instructors/new" element={<AddInstructorPage />} />
            <Route path="instructors/:id" element={<InstructorDetailsPage />} />
            <Route path="instructors/:id/edit" element={<AddInstructorPage />} />
            <Route path="instructors/:id/invitation-sent" element={<InvitationSentPage />} />
            <Route path="announcements" element={<AnnouncementsList />} />
            <Route path="announcements/new" element={<AnnouncementForm />} />
            <Route path="announcements/:id" element={<AnnouncementView />} />
            <Route path="announcements/:id/edit" element={<AnnouncementForm />} />
            <Route path="qa" element={<QuestionInbox />} />
            <Route path="qa/:id" element={<QuestionDetail />} />
            <Route path="notifications/templates" element={<NotificationTemplatesPage />} />
            <Route path="notifications/templates/new" element={<NotificationTemplateEditorPage />} />
            <Route path="notifications/templates/:id" element={<NotificationTemplateEditorPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="tickets" element={<TicketsListPage />} />
            <Route path="tickets/dashboard" element={<TenantTicketsDashboardPage />} />
            <Route path="tickets/:ticketId" element={<TenantTicketDetailsPage />} />
            <Route path="feature-requests" element={<FeatureRequestsPage />} />
            <Route path="feature-requests/new" element={<FeatureRequestCreatePage />} />
            <Route path="feature-requests/:id" element={<FeatureRequestDetailPage />} />
            <Route path="profile" element={<MyProfilePage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="quiz-studio" element={<QuizStudioPage />} />
            <Route path="test-studio" element={<TestStudioPage />} />
            <Route path="question-bank" element={<QuestionBankPage />} />
            <Route path="tasks" element={<AccessRoute anyOf={["task:read", "task:manage"]}><WorkspacePage title="Tasks" description="Track assignments and work that needs attention." icon={ClipboardList} /></AccessRoute>} />
            <Route path="calendar" element={<AccessRoute anyOf={["calendar:read", "calendar:manage"]}><WorkspacePage title="Calendar" description="View classes, deadlines, and upcoming events." icon={Calendar} /></AccessRoute>} />
            <Route path="analytics" element={<AccessRoute anyOf={["analytics:read"]}><WorkspacePage title="Analytics" description="Review course performance and learner engagement." icon={BarChart2} /></AccessRoute>} />
            <Route path="messages" element={<AccessRoute anyOf={["message:read", "message:send", "message:manage"]}><WorkspacePage title="Messages" description="Read and manage workspace conversations." icon={MessageSquare} /></AccessRoute>} />
            <Route path="search" element={<AccessRoute anyOf={["search:use"]}><WorkspacePage title="Search" description="Search across your workspace, courses, and users." icon={Search} /></AccessRoute>} />
            <Route path="ai-assistant" element={<AccessRoute anyOf={["ai:use", "ai:manage"]}><WorkspacePage title="AI Assistant" description="Create and refine learning content with AI." icon={Sparkles} /></AccessRoute>} />
            <Route path="settings" element={<AccessRoute anyOf={["settings:read", "settings:manage"]}><WorkspacePage title="Settings" description="Configure your workspace and account preferences." icon={Settings} /></AccessRoute>} />
            <Route path="*" element={<Navigate to="/partner/home" replace />} />
          </Route>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}

    </Routes>
  );
}

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <PortalProvider>
        <PortalRoutes />
      </PortalProvider>
    </Router>
  );
}

export default App;

