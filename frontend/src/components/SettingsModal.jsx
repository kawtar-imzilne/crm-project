import { useState, useEffect } from "react";
import { X, Globe, Calendar as CalendarIcon, DollarSign, Save, Bell, Palette, Sun, Moon } from "lucide-react";
import { useSettings } from "../context/SettingsContext";

export default function SettingsModal({ isOpen, onClose }) {
  const { t } = useSettings();
  const [activeTab, setActiveTab] = useState("general");

  const tabs = [
    { id: "general", label: t("settings_modal.general"), icon: Globe },
    { id: "notifications", label: t("settings_modal.notifications"), icon: Bell },
    { id: "appearance", label: t("settings_modal.appearance"), icon: Palette },
  ];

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-800 dark:text-slate-100">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t('settings.title')}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs centrées */}
        <div className="flex justify-center gap-2 px-6 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Contenu centré */}
        <div className="p-6 max-w-sm mx-auto">
          {/* Général */}
          {activeTab === "general" && (
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 text-center">{t('settings_modal.general')}</h3>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2 justify-center">
                  <Globe className="w-4 h-4" /> {t('settings_modal.language')}
                </label>
                <select
                  value={language}
                  onChange={handleLanguageChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-center"
                >
                  <option value="fr">{t('locale.fr')}</option>
                  <option value="en">{t('locale.en')}</option>
                  <option value="ar">{t('locale.ar')}</option>
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2 justify-center">
                  <CalendarIcon className="w-4 h-4" /> {t('settings_modal.date_format')}
                </label>
                <select
                  value={dateFormat}
                  onChange={handleDateFormatChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-center"
                >
                  <option value="fr-FR">{t('settings_modal.date_format_fr')}</option>
                  <option value="en-US">{t('settings_modal.date_format_us')}</option>
                  <option value="en-GB">{t('settings_modal.date_format_gb')}</option>
                  <option value="iso">{t('settings_modal.date_format_iso')}</option>
                </select>
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 mb-2 justify-center">
                  <DollarSign className="w-4 h-4" /> {t('settings_modal.currency')}
                </label>
                <select
                  value={currency}
                  onChange={handleCurrencyChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-center"
                >
                  <option value="MAD">{t('settings_modal.currency_mad')}</option>
                  <option value="EUR">{t('settings_modal.currency_eur')}</option>
                  <option value="USD">{t('settings_modal.currency_usd')}</option>
                </select>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <div className="space-y-4 text-center">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{t('settings_modal.notifications')}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{t('settings_modal.notifications_coming_soon')}</p>
            </div>
          )}

          {/* Apparence */}
          {activeTab === "appearance" && (
            <div className="space-y-4 text-center">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">{t('settings_modal.appearance')}</h3>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => {
                    localStorage.setItem("app_theme", "light");
                    document.documentElement.classList.remove("dark");
                    window.dispatchEvent(new Event("preferences-updated"));
                  }}
                  className="flex items-center justify-center w-12 h-12 rounded-lg border border-slate-300 bg-white text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-700 dark:bg-slate-900 dark:text-amber-300 transition"
                  title={t('theme.light')}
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
                  title={t('theme.dark')}
                >
                  <Moon className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{t('settings_modal.appearance_desc')}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-center gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {t('settings_modal.cancel')}
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white dark:bg-indigo-700 dark:text-slate-100 hover:bg-indigo-700 dark:hover:bg-indigo-800 flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> {t('settings_modal.save')}
          </button>
        </div>
      </div>
    </div>
  );
}