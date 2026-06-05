import { Eye, Edit2, Trash2, CreditCard, Sparkles } from 'lucide-react';

const STATUS_CONFIG = {
  active: {
    label: 'Actif',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-200',
    dot: 'bg-emerald-500',
    darkBg: 'dark:bg-emerald-900/60',
    darkText: 'dark:text-emerald-200',
    darkRing: 'dark:ring-emerald-700',
    darkDot: 'dark:bg-emerald-300',
  },
  expired: {
    label: 'Expiré',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    ring: 'ring-rose-200',
    dot: 'bg-rose-500',
    darkBg: 'dark:bg-rose-900/60',
    darkText: 'dark:text-rose-200',
    darkRing: 'dark:ring-rose-700',
    darkDot: 'dark:bg-rose-300',
  },
  cancelled: {
    label: 'Annulé',
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    ring: 'ring-slate-200',
    dot: 'bg-slate-400',
    darkBg: 'dark:bg-slate-800',
    darkText: 'dark:text-slate-200',
    darkRing: 'dark:ring-slate-700',
    darkDot: 'dark:bg-slate-500',
  },
  pending: {
    label: 'En attente',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
    dot: 'bg-amber-500',
    darkBg: 'dark:bg-amber-900/50',
    darkText: 'dark:text-amber-200',
    darkRing: 'dark:ring-amber-700',
    darkDot: 'dark:bg-amber-300',
  },
};

const formatDate = (value) => {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return value;
  }
};

export default function SubscriptionTable({ subscriptions, loading, onView, onEdit, onDelete, onGenerateInvoice }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">Abonnements</p>
          <p className="text-lg font-semibold text-gray-900">Vue globale</p>
        </div>
        <span className="text-sm text-gray-500">{subscriptions.length} abonnement{subscriptions.length > 1 ? 's' : ''}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Client</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Produit</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Type</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Période</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Prochaine facture</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Statut</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-6 py-16 text-center text-sm text-gray-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    Chargement...
                  </div>
                </td>
              </tr>
            ) : subscriptions.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-16 text-center text-sm text-gray-500">
                  Aucun abonnement correspondant aux filtres.
                </td>
              </tr>
            ) : (
              subscriptions.map((sub) => {
                const status = STATUS_CONFIG[sub.status] || STATUS_CONFIG.pending;
                const productName = sub.product?.name || 'Produit indisponible';

                return (
                  <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/30 dark:to-blue-900/30 flex items-center justify-center text-indigo-700 dark:text-indigo-200 font-semibold text-sm">
                          {sub.client?.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{sub.client?.name || 'Client inconnu'}</p>
                          <p className="text-xs text-gray-400 dark:text-slate-400">ID #{sub.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-800">{productName}</p>
                      <p className="text-xs text-gray-400">{typeof sub.product?.price !== 'undefined' ? `${sub.product.price.toLocaleString('fr-FR')} DH` : '-'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-medium">
                        <Sparkles className="w-3.5 h-3.5 text-gray-500" />
                        {sub.type === 'yearly' ? 'Annuel' : 'Mensuel'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div>{formatDate(sub.start_date)}</div>
                      <div className="text-xs text-gray-400">→ {formatDate(sub.end_date)}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{formatDate(sub.next_invoice_date)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${status.bg} ${status.text} ring-1 ${status.ring} ${status.darkBg || ''} ${status.darkText || ''} ${status.darkRing || ''}`}>
                        <span className={`w-2 h-2 rounded-full ${status.dot} ${status.darkDot || ''}`} />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button onClick={() => onView(sub)} className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all" title="Voir détails">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => onEdit(sub)} className="p-2 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-all" title="Modifier">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => onGenerateInvoice(sub)} className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all" title="Générer facture">
                        <CreditCard className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDelete(sub)} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                    </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}