import { CreditCard, Banknote, CheckCircle2, Clock } from 'lucide-react';

const METHOD_CONFIG = {
  cash: { label: 'Espèces', icon: Banknote },
  bank: { label: 'Virement', icon: CreditCard },
  card: { label: 'Carte', icon: CreditCard },
  visa: { label: 'Visa', icon: CreditCard },
  mastercard: { label: 'Mastercard', icon: CreditCard },
};

const STATUS_CONFIG = {
  completed: { label: 'Terminé', bg: 'bg-emerald-50', text: 'text-emerald-700' },
  pending: { label: 'En attente', bg: 'bg-amber-50', text: 'text-amber-700' },
};

const formatDate = (value) => {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return value;
  }
};

export default function PaymentTable({ payments, loading }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">Paiements</p>
          <p className="text-lg font-semibold text-gray-900">Historique</p>
        </div>
        <span className="text-sm text-gray-500">{payments.length} paiement{payments.length > 1 ? 's' : ''}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Facture</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Client</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Montant</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Méthode</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Date</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center text-sm text-gray-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    Chargement des paiements...
                  </div>
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center text-sm text-gray-500">Aucun paiement trouvé.</td>
              </tr>
            ) : (
              payments.map((payment) => {
                const method = METHOD_CONFIG[payment.payment_method] || METHOD_CONFIG.cash;
                const Icon = method.icon || CreditCard;
                const status = STATUS_CONFIG[payment.status] || STATUS_CONFIG.completed;

                return (
                  <tr key={payment.id} className="hover:bg-gray-50/50 transition-colors duration-150">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">#{payment.invoice?.id || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{payment.invoice?.client?.name || '—'}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {Number(payment.amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-gray-100 grid place-items-center text-gray-600">
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        {method.label}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDate(payment.payment_date)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${status.bg} ${status.text}`}>
                        {payment.status === 'completed' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        {status.label}
                      </span>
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