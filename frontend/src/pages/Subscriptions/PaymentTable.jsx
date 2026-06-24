import { useState } from 'react';
import { CreditCard, Banknote, CheckCircle2, Clock, AlertCircle, ArrowRight, X } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";
import { useAuth } from "../../context/AuthContext";
import { can } from '../../components/PermissionGuard';
import api from '../../services/api';

const METHOD_CONFIG = (t) => ({
  cash: { label: t('payments.cash'), icon: Banknote },
  bank: { label: t('payments.bank'), icon: CreditCard },
  card: { label: t('payments.card'), icon: CreditCard },
  visa: { label: 'Visa', icon: CreditCard },
  mastercard: { label: 'Mastercard', icon: CreditCard },
  stripe: { label: 'Stripe', icon: CreditCard },
  paypal: { label: 'PayPal', icon: CreditCard },
});

const STATUS_CONFIG = {
  paid: { label: 'Payé', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
  pending: { label: 'En attente', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
  failed: { label: 'Échoué', bg: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200' },
  refunded: { label: 'Remboursé', bg: 'bg-slate-100', text: 'text-slate-600', ring: 'ring-slate-200' },
};

const STATUS_ICONS = {
  paid: CheckCircle2,
  pending: Clock,
  failed: AlertCircle,
  refunded: X,
};

const MANUAL_TRANSITIONS = {
  pending: ['paid', 'failed'],
};

export default function PaymentTable({ payments, loading, onRefresh, onView }) {
  const { user } = useAuth();
  const { t, formatDate, formatCurrency } = useSettings();
  const [changingStatus, setChangingStatus] = useState(null);
  const [error, setError] = useState('');

  const handleStatusChange = async (paymentId, newStatus) => {
    setError('');
    setChangingStatus(paymentId);
    try {
      await api.patch(`/payments/${paymentId}/status`, { status: newStatus });
      onRefresh?.();
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors du changement de statut');
    } finally {
      setChangingStatus(null);
    }
  };

  const methodConfig = METHOD_CONFIG(t);

  const getStatusIcon = (status) => {
    const Icon = STATUS_ICONS[status] || Clock;
    return <Icon className="w-3 h-3" />;
  };

  return (
    <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-gray-200 dark:border-slate-700/50 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700/30 bg-gray-50/50 dark:bg-slate-800/30 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t('subscriptions.payment_table')}</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">{t('subscriptions.payment_history_table')}</p>
        </div>
        <span className="text-sm text-gray-500 dark:text-slate-400">{payments.length} {payments.length > 1 ? 'paiements' : 'paiement'}</span>
      </div>
      {error && (
        <div className="mx-6 mt-4 px-4 py-2 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 text-sm rounded-lg">
          {error}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-left">
          <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">N° Paiement</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('payments.client_column')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Abonnement</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('payments.amount_column')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('payments.method_column')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('payments.date_column')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('common.status')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Notes</th>
              {(can(user, 'edit') || user?.role === 'admin') && (
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700/30">
            {loading ? (
              <tr>
                <td colSpan="9" className="px-6 py-16 text-center text-sm text-gray-500 dark:text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    {t('payments.loading')}
                  </div>
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan="9" className="px-6 py-16 text-center text-sm text-gray-500 dark:text-slate-400">{t('payments.no_payments')}</td>
              </tr>
            ) : (
              payments.map((payment) => {
                const method = methodConfig[payment.payment_method] || methodConfig.cash;
                const Icon = method.icon || CreditCard;
                const status = STATUS_CONFIG[payment.status] || STATUS_CONFIG.pending;
                const transitions = MANUAL_TRANSITIONS[payment.status] || [];
                const canChangeStatus = (can(user, 'edit') || user?.role === 'admin') && transitions.length > 0;

                return (
                  <tr key={payment.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/20 transition-colors duration-150">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                      <button
                        onClick={() => onView?.(payment)}
                        className="text-indigo-600 hover:text-indigo-800 hover:underline font-medium"
                      >
                        {payment.payment_number || `#${payment.id}`}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">{payment.invoice?.client?.name || payment.client?.name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">
                      {payment.subscription?.id ? `#${payment.subscription.id}` : payment.invoice?.subscription_id ? `#${payment.invoice.subscription_id}` : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(payment.amount)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-gray-100 dark:bg-slate-700 grid place-items-center text-gray-600 dark:text-slate-400">
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        {method.label}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">{formatDate(payment.payment_date)}</td>
                    <td className="px-6 py-4">
                      {canChangeStatus ? (
                        <div className="relative group">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ring-1 ${status.bg} ${status.text} ${status.ring} hover:ring-2`}>
                            {getStatusIcon(payment.status)}
                            {status.label}
                            <ArrowRight className="w-3 h-3 opacity-50" />
                          </span>
                          <div className="absolute top-full left-0 mt-1 z-10 hidden group-hover:block bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg py-1 min-w-[140px]">
                            {transitions.map((target) => {
                              const targetCfg = STATUS_CONFIG[target] || STATUS_CONFIG.pending;
                              return (
                                <button
                                  key={target}
                                  onClick={() => handleStatusChange(payment.id, target)}
                                  disabled={changingStatus === payment.id}
                                  className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-gray-50 dark:hover:bg-slate-700/30 flex items-center gap-2 ${targetCfg.text}`}
                                >
                                  {getStatusIcon(target)}
                                  Marquer {targetCfg.label.toLowerCase()}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ring-1 ${status.bg} ${status.text} ${status.ring}`}>
                          {getStatusIcon(payment.status)}
                          {status.label}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-slate-400 max-w-[200px] truncate">{payment.notes || '—'}</td>
                    {(can(user, 'edit') || user?.role === 'admin') && (
                      <td className="px-6 py-4">
                        {changingStatus === payment.id && (
                          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        )}
                      </td>
                    )}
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