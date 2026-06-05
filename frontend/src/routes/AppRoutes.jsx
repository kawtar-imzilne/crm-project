import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HelpPage from '../pages/HelpPage';
import Register from "../pages/Register";
import Login from "../pages/Login";
import CalendarPage from "../pages/CalendarPage";
import Leads from "../pages/Leads";
import LeadDetailPage from "../pages/LeadDetailPage";
import DashboardLayout from "../pages/dashboard/DashboardLayout";
import Dashboard from "../pages/Dashboard/dashboard";
import Clients from "../pages/clients/Clients";
import Subscriptions from '../pages/subscriptions/Subscriptions';
import Invoices from '../pages/invoices/Invoices';
import Payments from '../pages/payments/Payments';
import Products from '../pages/products/Products';
import Tickets from '../pages/tickets/Tickets';
import Notifications from '../pages/notifications/Notifications';

import Kanban from "../pages/kanban";
import ActivitiesPage from "../pages/Activities";
import PendingTasks from "../pages/Activities/PendingTasks";
import Calendar from "../pages/Activities/Calendar";

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
};

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Redirect */}
        <Route path="/" element={<Navigate to="/dashboard" />} />

        {/* Auth */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
         <Route path="/help" element={<HelpPage />} /> 

        {/* Dashboard layout wrapper for protected pages */}
        <Route
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="leads" element={<Leads />} />
          <Route path="clients" element={<Clients />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="payments" element={<Payments />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="products" element={<Products />} />
          <Route path="tickets" element={<Tickets />} />
          <Route path="leads/:id" element={<LeadDetailPage />} />
          <Route path="kanban" element={<Kanban />} />
          

        </Route>


        {/* 404 */}
        <Route path="*" element={<Navigate to="/register" />} />
        
      <Route path="/" element={<ActivitiesPage />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/activities/pending" element={<PendingTasks />} />
        <Route path="/activities/calendar" element={<Calendar />} />
      </Routes>
    </BrowserRouter>
  );
}