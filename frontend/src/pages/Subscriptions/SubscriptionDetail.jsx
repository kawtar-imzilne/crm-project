// src/pages/subscriptions/SubscriptionDetail.jsx
import { useEffect, useState } from 'react';
import { getInvoices } from '../../services/invoiceService';
import { X, CreditCard, Calendar, Clock, User, Package, Tag, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import PaymentForm from '../invoices/PaymentForm';

export default function SubscriptionDetail({ subscription, onClose, onRefresh }) {
  const [invoices, setInvoices] = useState([]);
  const [showPayment, setShowPayment] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (subscription?.client_id) {
      setLoading(true);
      // Récupérer toutes les factures du client
      getInvoices({ client_id: subscription.client_id })
        .then(res => {
          // Filtrer les factures émises après la date de début de l'abonnement
          const related = res.data.data.filter(inv => 
            new Date(inv.issued_date) >= new Date(subscription.start_date)
          );
          setInvoices(related);
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [subscription]);

  if (!subscription) return null;

  const formatDate = (date) => {
    if (!date) return 'Non renseignée';
    return new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      expired: 'bg-rose-100 text-rose-700 border-rose-200',
      cancelled: 'bg-gray-100 text-gray-700 border-gray-200'
    };
    return colors[status] || colors.expired;
  };

  const getInvoiceStatusBadge = (status) => {
    const config = {
      paid: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    const labels = { paid: 'Payée', pending: 'En attente', cancelled: 'Annulée' };
    return <span className={`px-2 py-1 rounded-lg text-xs font-medium ${config[status]}`}>{labels[status]}</span>;
  };

  const daysLeft = Math.ceil((new Date(subscription.end_date) - new Date()) / (1000 * 60 * 60 * 24));
  const isExpiringSoon = daysLeft <= 7 && daysLeft > 0 && subscription.status === 'active';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-800/95 shadow-2xl animate-slideUp">
        {/* Header gradient */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Abonnement #{subscription.id}</h2>
                  <p className="text-blue-100 text-sm mt-1">
                    {subscription.client?.name} • Créé le {formatDate(subscription.created_at)}
                  </p>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Détails de l'abonnement */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/30">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
                <Package className="w-5 h-5 text-indigo-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">Détails de l'abonnement</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 hover:shadow-md transition dark:bg-slate-800/40">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10"><User className="w-4 h-4 text-blue-500" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">Client</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{subscription.client?.name}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 hover:shadow-md transition dark:bg-slate-800/40">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-500/10"><Package className="w-4 h-4 text-purple-500" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">Produit</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{subscription.product?.name}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">{subscription.product?.price} MAD</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 hover:shadow-md transition dark:bg-slate-800/40">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-500/10"><Tag className="w-4 h-4 text-amber-500" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">Type</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{subscription.type === 'monthly' ? 'Mensuel' : 'Annuel'}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 hover:shadow-md transition dark:bg-slate-800/40">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-green-50 dark:bg-green-500/10"><Calendar className="w-4 h-4 text-green-500" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">Date début</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDate(subscription.start_date)}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 hover:shadow-md transition dark:bg-slate-800/40">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-red-50 dark:bg-red-500/10"><Clock className="w-4 h-4 text-red-500" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">Date fin</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDate(subscription.end_date)}</p>
                    {isExpiringSoon && <p className="text-xs text-orange-600 mt-1">Expire dans {daysLeft} jour(s)</p>}
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 hover:shadow-md transition dark:bg-slate-800/40">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10"><CheckCircle className="w-4 h-4 text-emerald-500" /></div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">Statut</p>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ring-1 ${getStatusColor(subscription.status)}`}>
                      {subscription.status === 'active' ? 'Actif' : subscription.status === 'expired' ? 'Expiré' : 'Annulé'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Factures associées */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/30">
              <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-500/10"><FileText className="w-5 h-5 text-orange-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">Factures associées</h3>
            </div>
            {loading ? (
              <div className="text-center py-8 dark:text-slate-400">Chargement des factures...</div>
            ) : invoices.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-slate-400">Aucune facture trouvée pour ce client</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">N°</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">Montant</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">Émission</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">Échéance</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">Statut</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700/30">
                    {invoices.map(inv => (
                      <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition">
                        <td className="px-4 py-3 dark:text-slate-300">#{inv.id}</td>
                        <td className="px-4 py-3 font-medium dark:text-slate-200">{inv.total_amount} MAD</td>
                        <td className="px-4 py-3 dark:text-slate-300">{inv.issued_date}</td>
                        <td className="px-4 py-3 dark:text-slate-300">{inv.due_date}</td>
                        <td className="px-4 py-3">{getInvoiceStatusBadge(inv.status)}</td>
                        <td className="px-4 py-3 text-right">
                          {inv.status !== 'paid' && (
                            <button
                              onClick={() => setShowPayment(inv)}
                              className="inline-flex items-center gap-1 px-3 py-1 text-sm text-green-600 hover:text-green-700 transition"
                            >
                              <CreditCard size={16} /> Payer
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 dark:bg-slate-800/90 border-t border-gray-200 dark:border-slate-700/50 px-8 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-slate-200 font-medium hover:bg-gray-50 dark:hover:bg-slate-600 hover:border-gray-400 dark:hover:border-slate-500 transition"
          >
            Fermer
          </button>
        </div>
      </div>

      {/* Modal de paiement */}
      {showPayment && (
        <PaymentForm
          invoice={showPayment}
          onClose={() => setShowPayment(null)}
          onSuccess={() => {
            setShowPayment(null);
            // Rafraîchir la liste des factures
            getInvoices({ client_id: subscription.client_id }).then(res => {
              const related = res.data.data.filter(inv => 
                new Date(inv.issued_date) >= new Date(subscription.start_date)
              );
              setInvoices(related);
            });
            if (onRefresh) onRefresh();
          }}
        />
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-slideUp { animation: slideUp 0.4s ease-out; }
      `}</style>
    </div>
  );
}