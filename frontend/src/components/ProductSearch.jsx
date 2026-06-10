import { useState, useMemo } from 'react';
import { Search, Plus } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function ProductSearch({ products = [], onSelect }) {
  const { t } = useSettings();
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter(p => (p.name || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q) || (p.barcode || '').toLowerCase().includes(q)).slice(0,10);
  }, [query, products]);

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('products.search_placeholder') || "Rechercher produit (nom, SKU, code barre)"} className="w-full pl-10 pr-3 py-2 rounded-lg border border-slate-200" />
        </div>
        <button type="button" onClick={() => { const found = products.find(p => (p.sku || '').toLowerCase() === query.trim().toLowerCase()); if (found) onSelect(found); }} className="px-3 py-2 bg-indigo-600 text-white rounded-lg flex items-center gap-2">{t('common.add') || 'Ajouter'}</button>
      </div>
      {results.length > 0 && (
        <div className="mt-2 bg-white border border-slate-200 rounded-lg shadow max-h-56 overflow-y-auto z-20">
          {results.map(p => (
            <button key={p.id} type="button" onClick={() => { onSelect(p); setQuery(''); }} className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center justify-between">
              <div>
                <div className="font-medium text-slate-900">{p.name}</div>
                <div className="text-xs text-slate-500">{p.sku || ''} — {p.category || t('common.all') || 'Général'}</div>
              </div>
              <div className="text-sm text-slate-700 font-semibold">{(p.price||0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
