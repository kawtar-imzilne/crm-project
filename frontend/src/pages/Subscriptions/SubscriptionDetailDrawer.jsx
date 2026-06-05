import { X, CreditCard, Calendar, Clock, User, Package, Tag, CheckCircle2, AlertCircle } from 'lucide-react';

const formatDate = (value) => {
  if (!value) return '-';
  try {
    return new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return value;
  }
};

const STATUS_CONFIG = {
  active: { label: 'Actif', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  expired: { label: 'Expiré', color: 'text-rose-600', bg: 'bg-rose-50' },
  cancelled: { label: 'Annulé', color: 'text-gray-600', bg: 'bg-gray-50' },
  pending: { label: 'En attente', color: 'text-amber-600', bg: 'bg-amber-50' },
};

export default function SubscriptionDetailDrawer({ subscription, invoices, payments, onClose }) {
  const relatedInvoices = invoices?.filter((invoice) => invoice.subscription_id === subscription?.id) || [];
  const relatedPayments = payments?.filter((payment) => relatedInvoices.some((invoice) => invoice.id === payment.invoice_id)) || [];
  const totalInvoiced = relatedInvoices.reduce((sum, invoice) => sum + Number(invoice.total_amount || 0), 0);
  const totalPaid = relatedPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const remaining = Math.max(0, totalInvoiced - totalPaid);
  const status = subscription ? STATUS_CONFIG[subscription.status] || STATUS_CONFIG.pending : STATUS_CONFIG.pending;

  if (!subscription) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white shadow-2xl overflow-y-auto rounded-2xl animate-slideUp">
        
        {/* HEADER */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-5 rounded-t-2xl">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Détails de l'abonnement</h2>
                  <p className="text-blue-100 text-sm mt-0.5">ID #{subscription.id}</p>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition text-white">
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* SECTION CLIENT */}
          <div className="p-4 rounded-lg border border-gray-200">
            <h3 className="flex items-center gap-2 text-blue-700 font-bold mb-4">
              <User size={20} />
              Client
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center">
                <span className="text-xl font-bold text-indigo-700">
                  {subscription.client?.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900">{subscription.client?.name || 'Client inconnu'}</p>
                <p className="text-sm text-gray-500">{subscription.client?.contact_email || 'Email non renseigné'}</p>
              </div>
            </div>
          </div>

          {/* SECTION PRODUIT */}
          <div className="p-4 rounded-lg border border-green-100">
            <h3 className="flex items-center gap-2 text-green-700 font-bold mb-4">
              <Package size={20} />
              Produit
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Nom</p>
                <p className="text-base font-semibold text-gray-900">{subscription.product?.name || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Prix</p>
                <p className="text-base font-semibold text-gray-900">
                  {Number(subscription.product?.price || 0).toLocaleString('fr-FR')} DH
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Type</p>
                <p className="text-base font-semibold text-gray-900">{subscription.type === 'yearly' ? 'Annuel' : 'Mensuel'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Statut</p>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${status.bg} ${status.color}`}>
                  <span className={`w-2 h-2 rounded-full ${status.color === 'text-emerald-600' ? 'bg-emerald-500' : status.color === 'text-rose-600' ? 'bg-rose-500' : status.color === 'text-amber-600' ? 'bg-amber-500' : 'bg-gray-500'}`} />
                  {status.label}
                </span>
              </div>
            </div>
          </div>

          {/* SECTION PÉRIODE */}
          <div className="p-4 rounded-lg border border-purple-100">
            <h3 className="flex items-center gap-2 text-purple-700 font-bold mb-4">
              <Calendar size={20} />
              Période d'abonnement
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Date de début</p>
                <p className="text-base font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-green-500" />
                  {formatDate(subscription.start_date)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Date de fin</p>
                <p className="text-base font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-red-500" />
                  {formatDate(subscription.end_date)}
                </p>
              </div>
            </div>
          </div>

          {/* SECTION FINANCIER */}
          <div className="p-4 rounded-lg border border-gray-200">
            <h3 className="flex items-center gap-2 text-gray-700 font-bold mb-4">
              <CreditCard size={20} />
              Résumé financier
            </h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 rounded-lg bg-blue-50">
                <p className="text-xs text-blue-600 uppercase tracking-wide">Facturé</p>
                <p className="text-xl font-bold text-blue-700">{totalInvoiced.toLocaleString('fr-FR')} DH</p>
              </div>
              <div className="p-3 rounded-lg bg-emerald-50">
                <p className="text-xs text-emerald-600 uppercase tracking-wide">Payé</p>
                <p className="text-xl font-bold text-emerald-700">{totalPaid.toLocaleString('fr-FR')} DH</p>
              </div>
              <div className="p-3 rounded-lg bg-rose-50">
                <p className="text-xs text-rose-600 uppercase tracking-wide">Reste</p>
                <p className="text-xl font-bold text-rose-700">{remaining.toLocaleString('fr-FR')} DH</p>
              </div>
            </div>
          </div>

          {/* SECTION FACTURES */}
          {relatedInvoices.length > 0 && (
            <div className="p-4 rounded-lg border border-gray-200">
              <h3 className="flex items-center gap-2 text-gray-700 font-bold mb-4">
                <Tag size={20} />
                Factures associées ({relatedInvoices.length})
              </h3>
              <div className="space-y-2">
                {relatedInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Facture #{invoice.id}</p>
                      <p className="text-xs text-gray-500">Échéance: {formatDate(invoice.due_date)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">
                        {Number(invoice.total_amount || 0).toLocaleString('fr-FR')} DH
                      </p>
                      {invoice.status === 'paid' ? (
                        <span className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Payée</span>
                      ) : (
                        <span className="text-xs text-amber-600 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> En attente</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION PAIEMENTS */}
          {relatedPayments.length > 0 && (
            <div className="p-4 rounded-lg border border-gray-200">
              <h3 className="flex items-center gap-2 text-gray-700 font-bold mb-4">
                <CreditCard size={20} />
                Paiements enregistrés ({relatedPayments.length})
              </h3>
              <div className="space-y-2">
                {relatedPayments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {Number(payment.amount || 0).toLocaleString('fr-FR')} DH
                      </p>
                      <p className="text-xs text-gray-500">{payment.payment_method || 'Méthode inconnue'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{formatDate(payment.payment_date)}</p>
                      <span className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Confirmé</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-400 transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}