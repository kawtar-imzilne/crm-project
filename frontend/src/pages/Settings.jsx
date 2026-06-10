import { useState, useEffect } from "react";
import { useSettings } from "../context/SettingsContext";
import { useToast } from "../hooks/useToast";
import { getSettings, updateSettings } from "../services/settingsService";
import {
  Languages,
  Orbit,
  Globe,
  CalendarDays,
  Loader2,
} from "lucide-react";

const SUPPORTED_LANGUAGES = [
  { code: "fr", labelKey: "locale.fr" },
  { code: "en", labelKey: "locale.en" },
  { code: "es", labelKey: "locale.es" },
  { code: "ar", labelKey: "locale.ar" },
];

const TIMEZONES = [
  "Africa/Casablanca",
  "UTC",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Riyadh",
];

function SelectField({ icon: Icon, label, value, onChange, options, t }) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
        {Icon && <Icon className="w-4 h-4 text-slate-400" />}
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Settings() {
  const { t, setLocale, setCurrency: setGlobalCurrency, setTimezone: setGlobalTimezone, setDateFormat: setGlobalDateFormat } = useSettings();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({ regional: false, system: false });

  const [language, setLanguage] = useState("fr");
  const [currency, setCurrency] = useState("MAD");
  const [timezone, setTimezone] = useState("Africa/Casablanca");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  useEffect(() => {
    getSettings()
      .then((res) => {
        setLanguage(res.data.language || "fr");
        setCurrency(res.data.currency || "MAD");
        setTimezone(res.data.timezone || "Africa/Casablanca");
        setDateFormat(res.data.date_format || "DD/MM/YYYY");
      })
      .catch(() => toast.error(t("settings.error")))
      .finally(() => setLoading(false));
  }, []);

  const applySettings = (lang, curr, tz, df) => {
    setLocale(lang);
    setGlobalCurrency(curr);
    setGlobalTimezone(tz);
    setGlobalDateFormat(df);
  };

  const handleSaveRegional = async () => {
    setSaving((s) => ({ ...s, regional: true }));
    try {
      await updateSettings({ language, currency, timezone, date_format: dateFormat });
      applySettings(language, currency, timezone, dateFormat);
      toast.success(t("settings.saved"));
    } catch {
      toast.error(t("settings.error"));
    } finally {
      setSaving((s) => ({ ...s, regional: false }));
    }
  };

  const handleSaveSystem = async () => {
    setSaving((s) => ({ ...s, system: true }));
    try {
      await updateSettings({ language, currency, timezone, date_format: dateFormat });
      applySettings(language, currency, timezone, dateFormat);
      toast.success(t("settings.saved"));
    } catch {
      toast.error(t("settings.error"));
    } finally {
      setSaving((s) => ({ ...s, system: false }));
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
          <Orbit className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">
          {t("settings.title")}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Regionalisation */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-sm">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                {t("settings.regionalization")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("settings.regionalization.desc")}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <SelectField
              icon={Languages}
              label={t("settings.language")}
              value={language}
              onChange={setLanguage}
              options={SUPPORTED_LANGUAGES.map((l) => ({
                value: l.code,
                label: t(l.labelKey),
              }))}
              t={t}
            />

            <SelectField
              icon={Globe}
              label={t("settings.currency")}
              value={currency}
              onChange={setCurrency}
              options={[
                { value: "MAD", label: t("settings_modal.currency_mad") },
                { value: "EUR", label: t("settings_modal.currency_eur") },
                { value: "USD", label: t("settings_modal.currency_usd") },
              ]}
              t={t}
            />
          </div>

          <button
            onClick={handleSaveRegional}
            disabled={saving.regional}
            className="w-full mt-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-medium rounded-xl hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {saving.regional && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {saving.regional ? t("settings.saving") : t("settings.save")}
          </button>
        </div>

        {/* Paramètres système */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center shadow-sm">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
                {t("settings.system")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("settings.system.desc")}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <SelectField
              icon={Globe}
              label={t("settings.timezone")}
              value={timezone}
              onChange={setTimezone}
              options={TIMEZONES.map((tz) => ({
                value: tz,
                label: t(`settings.timezone.${tz}`),
              }))}
              t={t}
            />

            <SelectField
              icon={CalendarDays}
              label={t("settings.date_format")}
              value={dateFormat}
              onChange={setDateFormat}
              options={[
                { value: "DD/MM/YYYY", label: t("settings_modal.date_format_fr") },
                { value: "MM/DD/YYYY", label: t("settings_modal.date_format_us") },
                { value: "YYYY-MM-DD", label: t("settings_modal.date_format_iso") },
              ]}
              t={t}
            />
          </div>

          <button
            onClick={handleSaveSystem}
            disabled={saving.system}
            className="w-full mt-2 px-4 py-2.5 bg-gradient-to-r from-violet-500 to-purple-500 text-white text-sm font-medium rounded-xl hover:from-violet-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
          >
            {saving.system && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving.system ? t("settings.saving") : t("settings.save")}
          </button>
        </div>
      </div>
    </div>
  );
}
