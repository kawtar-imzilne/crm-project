import { useSettings } from "../../context/SettingsContext";

export default function LeadFilters({ filters, onChange }) {
  const { t } = useSettings();
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="space-y-2">
        <label className="block text-xs uppercase tracking-[0.18em] text-slate-400">{t('lead_filters.city')}</label>
        <input
          placeholder={t('lead_filters.all_cities')}
          value={filters.city || ""}
          onChange={(e) => onChange({ ...filters, city: e.target.value })}
          className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs uppercase tracking-[0.18em] text-slate-400">{t('lead_filters.status')}</label>
        <select
          value={filters.status || ""}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">{t('lead_filters.all_statuses')}</option>
          <option value="new">{t('status.new')}</option>
          <option value="contacted">{t('status.contacted')}</option>
          <option value="negotiation">{t('lead_filters.negotiation')}</option>
          <option value="converted">{t('status.converted')}</option>
          <option value="lost">{t('status.lost')}</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-xs uppercase tracking-[0.18em] text-slate-400">{t('lead_filters.priority')}</label>
        <select
          value={filters.priority || ""}
          onChange={(e) => onChange({ ...filters, priority: e.target.value })}
          className="w-full rounded-2xl border border-slate-700 bg-slate-950/90 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">{t('lead_filters.all_priorities')}</option>
          <option value="low">{t('priority.low')}</option>
          <option value="medium">{t('priority.medium')}</option>
          <option value="high">{t('priority.high')}</option>
        </select>
      </div>
    </div>
  );
}
