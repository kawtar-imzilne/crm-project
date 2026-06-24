import { X, Calendar, Clock, User, Package, Tag, CheckCircle2, AlertCircle, Mail, Phone, Building2 } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

const formatDate = (value, formatFn) => {
  if (!value) return '-';
  try {
    return formatFn(value);
  } catch {
    return value;
  }
};

const STATUS_CONFIG = (t) => ({
  active: { label: t('status.active'), color: 'text-emerald-600', bg: 'bg-emerald-50' },
  expired: { label: t('status.expired'), color: 'text-rose-600', bg: 'bg-rose-50' },
  cancelled: { label: t('status.cancelled'), color: 'text-gray-600', bg: 'bg-gray-50' },
  pending: { label: t('status.pending'), color: 'text-amber-600', bg: 'bg-amber-50' },
});

export default function SubscriptionDetailDrawer({ subscription, invoices, onClose }) {
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const relatedInvoices = invoices?.filter((invoice) => invoice.subscription_id === subscription?.id) || [];
  const status = subscription ? STATUS_CONFIG(t)[subscription.status] || STATUS_CONFIG(t).pending : STATUS_CONFIG(t).pending;

  if (!subscription) return null;

  const client = subscription.client || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 shadow-2xl overflow-y-auto rounded-2xl animate-slideUp">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-6 py-5 rounded-t-2xl">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{t('subscriptions.details')}</h2>
                  <p className="text-blue-100 text-sm mt-0.5">{subscription.subscription_number || '#' + subscription.id}</p>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition text-white">
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer Information */}
          <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
            <h3 className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold mb-4">
              <User size={20} />
              {t('common.client')}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('common.name')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{client.name || t('subscriptions.unknown_client')}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('common.email')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" /> {client.contact_email || client.email || t('subscriptions.email_not_provided')}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('common.company')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" /> {client.company || client.company_name || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('common.phone')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" /> {client.contact_phone || client.phone || '—'}</p>
              </div>
            </div>
          </div>

          {/* Product & Plan */}
          <div className="p-4 rounded-lg border border-green-100 dark:border-green-900/40">
            <h3 className="flex items-center gap-2 text-green-700 dark:text-green-400 font-bold mb-4">
              <Package size={20} />
              {t('common.product')}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('common.name')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{subscription.product?.name || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('subscriptions.plan')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{subscription.plan_name ? t('plans.' + subscription.plan_name) : '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('common.type')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{subscription.type === 'yearly' ? t('subscriptions.yearly') : t('subscriptions.monthly')}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('common.status')}</p>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${status.bg} ${status.color}`}>
                  <span className={`w-2 h-2 rounded-full ${status.color === 'text-emerald-600' ? 'bg-emerald-500' : status.color === 'text-rose-600' ? 'bg-rose-500' : status.color === 'text-amber-600' ? 'bg-amber-500' : 'bg-gray-500'}`} />
                  {status.label}
                </span>
              </div>
            </div>
          </div>

          {/* Period */}
          <div className="p-4 rounded-lg border border-purple-100 dark:border-purple-900/40">
            <h3 className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold mb-4">
              <Calendar size={20} />
              {t('subscriptions.period_label')}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('subscriptions.start_date')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-green-500" />
                  {formatDate(subscription.start_date, formatDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('subscriptions.end_date')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-red-500" />
                  {formatDate(subscription.end_date, formatDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t('subscriptions.renewal_date')}</p>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{formatDate(subscription.renewal_date, formatDate)}</p>
              </div>
            </div>
          </div>

          {/* Related Invoices */}
          {relatedInvoices.length > 0 && (
          <div className="p-4 rounded-lg border border-gray-200 dark:border-slate-700">
              <h3 className="flex items-center gap-2 text-gray-700 dark:text-slate-200 font-bold mb-4">
                <Tag size={20} />
                {t('subscriptions.related_invoices')} ({relatedInvoices.length})
              </h3>
              <div className="space-y-2">
                {relatedInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-700/30 hover:bg-gray-100 dark:hover:bg-slate-700/50 transition">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{invoice.invoice_number || `#${invoice.id}`}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{t('invoices.due_date')}: {formatDate(invoice.due_date, formatDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(invoice.amount)}</p>
                      {invoice.status === 'paid' ? (
                        <span className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {t('status.paid')}</span>
                      ) : (
                        <span className="text-xs text-amber-600 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {t('status.pending')}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium hover:bg-gray-50 dark:hover:bg-slate-700/30 hover:border-gray-400 dark:hover:border-slate-500 transition"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
