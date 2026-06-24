import { useEffect, useState } from "react";
import api from "../../services/api";
import { useSettings } from "../../context/SettingsContext";

export default function ClientFilters({ filters, onChange }) {
  const { t } = useSettings();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get("/categories")
      .then(res => setCategories(res.data.data || res.data))
      .catch(err => console.error("Erreur chargement catégories:", err));
  }, []);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <select
        value={filters.city || ""}
        onChange={(e) => onChange({ ...filters, city: e.target.value })}
        className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50 dark:focus:border-blue-500"
      >
        <option value="">{t('clients.all_cities')}</option>
        <option value="Casablanca">Casablanca</option>
        <option value="Rabat">Rabat</option>
        <option value="Marrakech">Marrakech</option>
        <option value="Fès">Fès</option>
        <option value="Tanger">Tanger</option>
        <option value="Agadir">Agadir</option>
      </select>

      <select
        value={filters.category_id || ""}
        onChange={(e) => onChange({ ...filters, category_id: e.target.value })}
        className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50 dark:focus:border-blue-500"
      >
        <option value="">{t('clients.all_categories')}</option>
        {categories.map(cat => (
          <option key={cat.id} value={cat.id}>{cat.name}</option>
        ))}
      </select>
    </div>
  );
}