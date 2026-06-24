import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";

export default function DashboardLayout() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { t } = useSettings();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [authLoading, user, navigate]);

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch (error) {
      console.error(error);
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  if (authLoading) {
    return (
      <div className="relative flex items-center justify-center h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 dark:from-blue-800 dark:via-blue-900 dark:to-indigo-950">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-300 dark:border-blue-700 rounded-full animate-spin border-t-blue-600 dark:border-t-blue-400"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full animate-pulse"></div>
            </div>
          </div>
          <p className="text-white text-lg font-medium animate-pulse">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <Sidebar 
        onLogout={handleLogout}
        userName={user?.nom || user?.name || t('common.user')}
        userRole={user?.role || "Administrateur"}
        userAvatar={user?.avatar_path || null}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar 
          userName={user?.nom || user?.name || t('common.user')} 
          userRole={user?.role || "Administrateur"}
          onLogout={handleLogout}
        />

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}