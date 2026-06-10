import { useEffect, useState } from 'react';
import { getClients } from '../../services/clientService';
import { getProducts } from '../../services/productService';
import { Filter } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

export default function SubscriptionFilters({ filters, onChange }) {
  const { t } = useSettings();
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    getClients().then(res => setClients(res.data.data));
    getProducts().then(res => setProducts(res.data.data));
  }, []);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="relative">
        <select
          value={filters.status || ''}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
        >
          <option value="">{t('subscriptions.all_statuses')}</option>
          <option value="active">✅ {t('subscriptions.active')}</option>
          <option value="expired">❌ {t('subscriptions.expired')}</option>
          <option value="cancelled">🚫 {t('subscriptions.cancelled')}</option>
        </select>
        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
      </div>

      <div className="relative">
        <select
          value={filters.client_id || ''}
          onChange={(e) => onChange({ ...filters, client_id: e.target.value })}
          className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
        >
          <option value="">{t('subscriptions.all_clients')}</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="relative">
        <select
          value={filters.product_id || ''}
          onChange={(e) => onChange({ ...filters, product_id: e.target.value })}
          className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
        >
          <option value="">{t('subscriptions.all_products')}</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
    </div>
  );
}
