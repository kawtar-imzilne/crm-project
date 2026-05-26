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
  Sun,
  UserCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ProfileSettingsModal from "./ProfileSettingsModal";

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
  const { user: contextUser } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileSettingsOpen, setIsProfileSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Use context user if available, fallback to props
  const user = contextUser || { name: userName, role: userRole, avatar_path: userAvatar };
  const displayName = user?.name || user?.nom || `${user?.prenom || ''} ${user?.nom || ''}`.trim() || "Utilisateur";
  
  // Vérifier si l'utilisateur a un avatar
  const hasAvatar = user?.avatar_path && user.avatar_path !== null;
  const avatarUrl = hasAvatar ? `http://localhost:8000/storage/${user.avatar_path}` : null;
  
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
      <div className="flex items-center justify-between px-4 py-1.5">
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-lg">
            <IconComponent className="h-4 w-4 text-white" />
          </div>
          
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                CRM Dashboard
              </p>
              <span className="text-slate-600 text-[10px]">/</span>
              <span className="text-[10px] text-indigo-400 font-medium">
                {currentPage.title}
              </span>
            </div>
            <h1 className="text-base lg:text-lg font-bold text-white tracking-tight">
              {currentPage.title}
            </h1>
            <p className="text-[10px] text-slate-400 hidden lg:block">
              {currentPage.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-800/50 border border-slate-700">
            <Calendar className="h-3 w-3 text-slate-400" />
            <span className="text-[10px] text-slate-300">
              {new Date().toLocaleDateString('fr-FR', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}
            </span>
          </div>

          <button className="relative p-1.5 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200 group">
            <Bell className="h-3.5 w-3.5 text-slate-400 group-hover:text-white transition-colors" />
            <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-red-500 ring-1 ring-slate-800" />
          </button>

          <button 
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200"
          >
            {isDarkMode ? (
              <Sun className="h-3.5 w-3.5 text-yellow-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>

          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 pl-2 pr-2 py-1 rounded-xl bg-slate-800/50 border border-slate-700 hover:bg-slate-700/50 transition-all duration-200 group"
            >
              <div className="relative">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shadow-lg overflow-hidden">
                  {hasAvatar && avatarUrl ? (
                    // Afficher l'image si l'utilisateur a un avatar
                    <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                  ) : (
                    // Afficher l'icône UserCircle si pas d'avatar
                    <UserCircle className="h-5 w-5 text-white" strokeWidth={1.5} />
                  )}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-slate-800" />
              </div>
              
              <div className="hidden lg:block text-left">
                <p className="text-xs font-medium text-white">
                  {displayName}
                </p>
                <p className="text-[10px] text-slate-400">{user?.role || userRole || "Utilisateur"}</p>
              </div>
              
              <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
            </button>

            {isProfileOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40"
                  onClick={() => setIsProfileOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-slate-800 rounded-xl shadow-xl border border-slate-700 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-slate-700">
                    <p className="text-sm font-medium text-white">{displayName}</p>
                    <p className="text-xs text-slate-400 mt-0.5">Connecté depuis aujourd'hui</p>
                  </div>
                  
                  <div className="py-1">
                    <button 
                      onClick={() => {
                        setIsProfileSettingsOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 transition-colors"
                    >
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
                  
                  <div className="border-t border-slate-700 my-1" />
                  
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
      <ProfileSettingsModal isOpen={isProfileSettingsOpen} onClose={() => setIsProfileSettingsOpen(false)} />
    </header>
  );
}