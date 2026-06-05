import { useState, useEffect } from "react";
import { X, Globe, Calendar as CalendarIcon, DollarSign, Save, Shield, Bell, Palette, Sun, Moon } from "lucide-react";

const tabs = [
  { id: "general", label: "Général", icon: Globe },
  { id: "security", label: "Sécurité", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Apparence", icon: Palette },
];

export default function SettingsModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("general");

  // Préférences
  const [language, setLanguage] = useState(() => localStorage.getItem("app_language") || "fr");
  const [dateFormat, setDateFormat] = useState(() => localStorage.getItem("app_dateFormat") || "fr-FR");
  const [currency, setCurrency] = useState(() => localStorage.getItem("app_currency") || "MAD");

  // Gestionnaires avec persistance immédiate
  const handleLanguageChange = (e) => {
    const value = e.target.value;
    setLanguage(value);
    localStorage.setItem("app_language", value);
    window.dispatchEvent(new Event("preferences-updated"));
  };
  const handleDateFormatChange = (e) => {
    const value = e.target.value;
    setDateFormat(value);
    localStorage.setItem("app_dateFormat", value);
    window.dispatchEvent(new Event("preferences-updated"));
  };
  const handleCurrencyChange = (e) => {
    const value = e.target.value;
    setCurrency(value);
    localStorage.setItem("app_currency", value);
    window.dispatchEvent(new Event("preferences-updated"));
  };

  // Sauvegarde globale
  const handleSave = () => {
    localStorage.setItem("app_language", language);
    localStorage.setItem("app_dateFormat", dateFormat);
    localStorage.setItem("app_currency", currency);
    window.dispatchEvent(new Event("preferences-updated"));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-800 dark:text-slate-100">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Paramètres</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row">
          {/* Barre latérale des onglets */}
          <div className="w-full md:w-48 bg-slate-50 dark:bg-slate-900/50 p-3 space-y-1 border-r border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Contenu de l'onglet actif */}
          <div className="flex-1 p-6">
            {/* Général */}
            {activeTab === "general" && (
              <div className="space-y-5">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Général</h3>
                {/* Langue */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                    <Globe className="w-4 h-4" /> Langue
                  </label>
                  <select
                    value={language}
                    onChange={handleLanguageChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
                {/* Format date */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                    <CalendarIcon className="w-4 h-4" /> Format de date
                  </label>
                  <select
                    value={dateFormat}
                    onChange={handleDateFormatChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  >
                    <option value="fr-FR">DD/MM/YYYY (ex: 25/05/2026)</option>
                    <option value="en-US">MM/DD/YYYY (ex: 05/25/2026)</option>
                    <option value="en-GB">DD/MM/YYYY (ex: 25/05/2026)</option>
                    <option value="iso">YYYY-MM-DD (ex: 2026-05-25)</option>
                  </select>
                </div>
                {/* Devise */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                    <DollarSign className="w-4 h-4" /> Devise par défaut
                  </label>
                  <select
                    value={currency}
                    onChange={handleCurrencyChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                  >
                    <option value="MAD">Dirham marocain (MAD)</option>
                    <option value="EUR">Euro (€)</option>
                    <option value="USD">Dollar US ($)</option>
                  </select>
                </div>
              </div>
            )}

            {/* Sécurité */}
            {activeTab === "security" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Sécurité</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Contenu à venir (2FA, mots de passe, etc.)</p>
              </div>
            )}

            {/* Notifications */}
            {activeTab === "notifications" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Notifications</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Préférences des alertes (email, push, etc.)</p>
              </div>
            )}

            {/* Apparence (avec icônes Soleil/Lune) */}
            {activeTab === "appearance" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Apparence</h3>
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      localStorage.setItem("app_theme", "light");
                      document.documentElement.classList.remove("dark");
                      window.dispatchEvent(new Event("preferences-updated"));
                    }}
                    className="flex items-center justify-center w-12 h-12 rounded-lg border border-slate-300 bg-white text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-700 dark:bg-slate-900 dark:text-amber-300 transition"
                    title="Mode clair"
                  >
                    <Sun className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      localStorage.setItem("app_theme", "dark");
                      document.documentElement.classList.add("dark");
                      window.dispatchEvent(new Event("preferences-updated"));
                    }}
                    className="flex items-center justify-center w-12 h-12 rounded-lg border border-slate-700 bg-slate-800 text-indigo-300 hover:bg-slate-700 dark:bg-slate-900 dark:text-indigo-200 transition"
                    title="Mode sombre"
                  >
                    <Moon className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Choisissez le thème clair ou sombre pour l'interface.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer avec bouton Enregistrer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white dark:bg-indigo-700 dark:text-slate-100 hover:bg-indigo-700 dark:hover:bg-indigo-800 flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}