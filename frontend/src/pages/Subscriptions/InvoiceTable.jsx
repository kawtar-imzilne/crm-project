import { Eye, Download, CreditCard, AlertTriangle } from 'lucide-react';

const STATUS_CONFIG = {
  paid: { label: 'Payée', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
  unpaid: { label: 'Impayée', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
  overdue: { label: 'En retard', bg: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200' },
};

const formatDate = (value) => {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return value;
  }
};

export default function InvoiceTable({ invoices, loading, onView, onExport, onRecordPayment }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">Factures</p>
          <p className="text-lg font-semibold text-gray-900">Suivi des paiements</p>
        </div>
        <span className="text-sm text-gray-500">{invoices.length} facture{invoices.length > 1 ? 's' : ''}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Facture</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Client</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Montant</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Émise</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Échéance</th>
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
                    Chargement des factures...
                  </div>
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-16 text-center text-sm text-gray-500">Aucune facture disponible.</td>
              </tr>
            ) : (
              invoices.map((invoice) => {
                const status = STATUS_CONFIG[invoice.status] || STATUS_CONFIG.unpaid;
                const overdue = invoice.status === 'overdue';

                return (
                  <tr key={invoice.id} className="hover:bg-gray-50/50 transition-colors duration-150">
                    <td className="px-6 py-4 font-medium text-gray-900">#{invoice.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{invoice.client?.name || '—'}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {Number(invoice.total_amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(invoice.issued_date)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(invoice.due_date)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${status.bg} ${status.text} ring-1 ${status.ring}`}>
                        {overdue && <AlertTriangle className="w-3 h-3 text-rose-500" />}
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button onClick={() => onView(invoice)} className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all" title="Voir détails">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => onExport(invoice)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all" title="Télécharger PDF">
                        <Download className="w-4 h-4" />
                      </button>
                      {invoice.status !== 'paid' && (
                        <button onClick={() => onRecordPayment(invoice)} className="p-2 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all" title="Enregistrer paiement">
                          <CreditCard className="w-4 h-4" />
                        </button>
                      )}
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