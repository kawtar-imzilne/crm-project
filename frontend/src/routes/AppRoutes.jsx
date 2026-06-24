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
import ObjectiveEvolutionPage from "../pages/ObjectiveEvolutionPage";
import Kanban from "../pages/kanban";
import ActivitiesPage from "../pages/Activities";
import PendingTasks from "../pages/Activities/PendingTasks";
import Calendar from "../pages/Activities/Calendar";
import Clients from "../pages/clients/Clients";
import ClientDetailPage from "../pages/clients/ClientDetailPage";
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
         <Route path="dashboard" element={<Dashboard />} />
          <Route path="team" element={<Team />} />
          <Route path="team-member/:id" element={<TeamMemberReport />} />
          <Route path="objectives" element={<Objectives />} />
          <Route path="objectives/:id" element={<ObjectiveDetailPage />} />
          <Route path="objectifs/:id/evolution" element={<ObjectiveEvolutionPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="leads" element={<Leads />} />
          <Route path="leads/:id" element={<LeadDetailPage />} />
          <Route path="kanban" element={<Kanban />} />
          <Route path="clients" element={<Clients />} />
          <Route path="clients/:id" element={<ClientDetailPage />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="products" element={<Products />} />
          <Route path="tickets" element={<Tickets />} />
          <Route path="messaging" element={<Messaging />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="activities/pending-tasks" element={<PendingTasks />} />
          <Route path="activities/calendar" element={<Calendar />} />
          <Route path="settings" element={<Settings />} />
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
