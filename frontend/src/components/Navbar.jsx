import { useLocation } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Calendar,
  Ticket,
  Receipt,
  Settings,
  Bell,
  ChevronDown,
  LogOut,
  User,
  HelpCircle,
  Moon,
  Sun
} from "lucide-react";

const titleMap = {
  "/home": { title: "Tableau de bord", icon: LayoutDashboard, description: "Vue d'ensemble de votre activité" },
  "/home/clients": { title: "Clients", icon: Users, description: "Gérez votre portefeuille clients" },
  "/home/payments": { title: "Paiements", icon: CreditCard, description: "Suivi des transactions" },
  "/home/subscriptions": { title: "Abonnements", icon: Calendar, description: "Gestion des abonnements" },
  "/home/tickets": { title: "Tickets", icon: Ticket, description: "Support client" },
  "/home/taxes": { title: "Taxes", icon: Receipt, description: "Gestion fiscale" },
  "/home/settings": { title: "Paramètres", icon: Settings, description: "Configuration du système" },
};

export default function Navbar({ userName, userAvatar, userRole, onLogout }) {
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const currentPage = titleMap[location.pathname] || { 
    title: "Luxpure CRM", 
    icon: LayoutDashboard, 
    description: "Solution CRM professionnelle" 
  };
  const IconComponent = currentPage.icon;

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/50 shadow-lg">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left Section - Title & Description */}
        <div className="flex items-center gap-4">
          {/* Page Icon */}
          <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg">
            <IconComponent className="h-5 w-5 text-white" />
          </div>
          
          {/* Title & Breadcrumb */}
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                CRM Dashboard
              </p>
              <span className="text-slate-600 text-xs">/</span>
              <span className="text-xs text-indigo-400 font-medium">
                {currentPage.title}
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold text-white tracking-tight mt-0.5">
              {currentPage.title}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 hidden lg:block">
              {currentPage.description}
            </p>
          </div>
        </div>

        {/* Right Section - Actions & User */}
        <div className="flex items-center gap-3">
          {/* Date Display */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-xs text-slate-300">
              {new Date().toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}
            </span>
          </div>

          {/* Notifications Button */}
          <button className="relative p-2 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200 group">
            <Bell className="h-4 w-4 text-slate-400 group-hover:text-white transition-colors" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-slate-800" />
          </button>

          {/* Dark Mode Toggle */}
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200"
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4 text-yellow-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-xl bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200 group"
            >
              {/* Avatar */}
              <div className="relative">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-lg">
                  {userAvatar ? (
                    <img src={userAvatar} alt={userName} className="h-full w-full rounded-full object-cover" />
                  ) : (
                    userName?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-slate-800" />
              </div>
              
              {/* User Name */}
              <div className="hidden lg:block text-left">
                <p className="text-sm font-medium text-white">
                  {userName || "Utilisateur"}
                </p>
                <p className="text-xs text-slate-400">{userRole || "Administrateur"}</p>
              </div>
              
              <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40"
                  onClick={() => setIsProfileOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-slate-800 rounded-xl shadow-xl border border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* User Info */}
                  <div className="px-4 py-3 border-b border-slate-700">
                    <p className="text-sm font-medium text-white">{userName || "Utilisateur"}</p>
                    <p className="text-xs text-slate-400 mt-0.5">Connecté depuis aujourd'hui</p>
                  </div>
                  
                  {/* Menu Items */}
                  <div className="py-1">
                    <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors">
                      <User className="h-4 w-4" />
                      Mon profil
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors">
                      <Settings className="h-4 w-4" />
                      Paramètres
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors">
                      <HelpCircle className="h-4 w-4" />
                      Aide
                    </button>
                  </div>
                  
                  {/* Divider */}
                  <div className="border-t border-slate-700 my-1" />
                  
                  {/* Logout Button */}
                  <button 
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-slate-700 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Déconnexion
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}