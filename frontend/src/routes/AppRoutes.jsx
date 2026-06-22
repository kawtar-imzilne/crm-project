import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HelpPage from '../pages/HelpPage';
import Register from "../pages/Register";
import Login from "../pages/Login";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import VerifyResetCode from "../pages/VerifyResetCode";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import VerifyEmailNotice from "../pages/VerifyEmailNotice";
import EmailVerified from "../pages/EmailVerified";
import CalendarPage from "../pages/CalendarPage";
import Leads from "../pages/Leads";
import LeadDetailPage from "../pages/LeadDetailPage";
import DashboardLayout from "../pages/dashboard/DashboardLayout";
import Dashboard from "../pages/dashboard/Dashboard";
import Team from "../pages/Team/Team";
import TeamMemberReport from "../pages/TeamMemberReport";
import Objectives from "../pages/Objectives";
import ObjectiveDetailPage from "../pages/ObjectiveDetailPage";
import Kanban from "../pages/kanban";
import ActivitiesPage from "../pages/Activities";
import PendingTasks from "../pages/Activities/PendingTasks";
import Calendar from "../pages/Activities/Calendar";
import Clients from "../pages/clients/Clients";
import Subscriptions from '../pages/subscriptions/Subscriptions';
import Products from '../pages/products/Products';
import Tickets from '../pages/tickets/Tickets';
import Notifications from '../pages/notifications/Notifications';
import Settings from '../pages/Settings';
import Messaging from '../pages/Messaging/Messaging';

// Admin pages
import UserManagement from '../pages/admin/UserManagement';
import AdminPermissions from '../pages/admin/AdminPermissions';
import AdminGuide from '../pages/admin/AdminGuide';
import AdminPasswordResets from '../pages/admin/AdminPasswordResets';

import RouteGuard from "../components/RouteGuard";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? <Navigate to="/dashboard" /> : children;
};

const NotFoundRedirect = () => {
  const token = localStorage.getItem("token");
  return <Navigate to={token ? "/dashboard" : "/login"} />;
};

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Redirect */}
        <Route path="/" element={<Navigate to="/dashboard" />} />

        {/* Auth - wrapped in PublicRoute (redirect to dashboard if logged in) */}
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
        <Route path="/verify-reset-code" element={<PublicRoute><VerifyResetCode /></PublicRoute>} />
        <Route path="/reset-password" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />
        <Route path="/verify-email-notice" element={<PublicRoute><VerifyEmailNotice /></PublicRoute>} />
        <Route path="/verify-email" element={<PublicRoute><EmailVerified /></PublicRoute>} />
        

        {/* Dashboard layout wrapper for protected pages */}
        <Route
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          {/* Main app pages — guarded by role */}
          <Route path="dashboard" element={<RouteGuard module="dashboard"><Dashboard /></RouteGuard>} />
          <Route path="team" element={<RouteGuard module="team"><Team /></RouteGuard>} />
          <Route path="team-member/:id" element={<RouteGuard module="team"><TeamMemberReport /></RouteGuard>} />
          <Route path="objectives" element={<RouteGuard module="objectives"><Objectives /></RouteGuard>} />
          <Route path="objectives/:id" element={<RouteGuard module="objectives"><ObjectiveDetailPage /></RouteGuard>} />
          <Route path="calendar" element={<RouteGuard module="calendar"><CalendarPage /></RouteGuard>} />
          <Route path="notifications" element={<RouteGuard module="notifications"><Notifications /></RouteGuard>} />
          <Route path="leads" element={<RouteGuard module="leads"><Leads /></RouteGuard>} />
          <Route path="leads/:id" element={<RouteGuard module="leads"><LeadDetailPage /></RouteGuard>} />
          <Route path="kanban" element={<RouteGuard module="pipeline"><Kanban /></RouteGuard>} />
          <Route path="clients" element={<RouteGuard module="clients"><Clients /></RouteGuard>} />
          <Route path="subscriptions" element={<RouteGuard module="subscriptions"><Subscriptions /></RouteGuard>} />
          <Route path="products" element={<RouteGuard module="products"><Products /></RouteGuard>} />
          <Route path="tickets" element={<RouteGuard module="tickets"><Tickets /></RouteGuard>} />
          <Route path="settings" element={<RouteGuard module="settings"><Settings /></RouteGuard>} />
          <Route path="messaging" element={<RouteGuard module="messaging"><Messaging /></RouteGuard>} />
          <Route path="activities" element={<RouteGuard module="activities"><ActivitiesPage /></RouteGuard>} />
          <Route path="activities/pending" element={<RouteGuard module="activities"><PendingTasks /></RouteGuard>} />
          <Route path="activities/calendar" element={<RouteGuard module="activities"><Calendar /></RouteGuard>} />

          {/* Admin routes */}
          <Route path="admin/users" element={<RouteGuard module="admin"><UserManagement /></RouteGuard>} />
          <Route path="admin/permissions" element={<RouteGuard module="admin"><AdminPermissions /></RouteGuard>} />
          <Route path="admin/guide" element={<RouteGuard module="admin"><AdminGuide /></RouteGuard>} />
          <Route path="admin/password-resets" element={<RouteGuard module="admin"><AdminPasswordResets /></RouteGuard>} />
        </Route>

        {/* Standalone help page — no sidebar, no navbar */}
        <Route path="help" element={<HelpPage />} />

        {/* 404 - redirect to dashboard if logged in, login otherwise */}
        <Route path="*" element={<NotFoundRedirect />} />
        
      </Routes>
    </BrowserRouter>
  );
}
