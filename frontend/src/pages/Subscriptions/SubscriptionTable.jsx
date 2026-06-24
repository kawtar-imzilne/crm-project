import PermissionGuard from "../../components/PermissionGuard";
import { Eye, Edit2, Sparkles } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

const STATUS_CONFIG = (t) => ({
  active: {
    label: t('status.active'),
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-200',
    dot: 'bg-emerald-500',
    darkBg: 'dark:bg-emerald-900/60',
    darkText: 'dark:text-emerald-200',
    darkRing: 'dark:ring-emerald-700',
    darkDot: 'dark:bg-emerald-300',
  },
  pending: {
    label: t('status.pending'),
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-200',
    dot: 'bg-amber-500',
    darkBg: 'dark:bg-amber-900/50',
    darkText: 'dark:text-amber-200',
    darkRing: 'dark:ring-amber-700',
    darkDot: 'dark:bg-amber-300',
  },
  suspended: {
    label: t('status.suspended'),
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    ring: 'ring-orange-200',
    dot: 'bg-orange-500',
    darkBg: 'dark:bg-orange-900/50',
    darkText: 'dark:text-orange-200',
    darkRing: 'dark:ring-orange-700',
    darkDot: 'dark:bg-orange-300',
  },
  expired: {
    label: t('status.expired'),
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
    label: t('status.cancelled'),
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    ring: 'ring-slate-200',
    dot: 'bg-slate-400',
    darkBg: 'dark:bg-slate-800',
    darkText: 'dark:text-slate-200',
    darkRing: 'dark:ring-slate-700',
    darkDot: 'dark:bg-slate-500',
  },
});

export default function SubscriptionTable({ subscriptions, loading, onView, onEdit, onDelete: _od, onGenerateInvoice: _ogi }) {
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const statusConfig = STATUS_CONFIG(t);

  const formatLocalDate = (value) => {
    if (!value) return '-';
    try {
      return formatDate(value);
    } catch {
      return value;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-700 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50 flex items-center justify-between">
        <div>
<p className="text-sm text-gray-500 dark:text-slate-400">{t('subscriptions.title')}</p>
           <p className="text-lg font-semibold text-gray-900 dark:text-slate-100">{t('subscriptions.global_view')}</p>
        </div>
        <span className="text-sm text-gray-500 dark:text-slate-400">{subscriptions.length} {subscriptions.length > 1 ? t('subscriptions.subscriptions_many') : t('subscriptions.subscriptions_one')}</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('invoices.client_column')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('common.product')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('subscriptions.plan')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('common.type')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('subscriptions.period_label')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('common.status')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('subscriptions.source')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400 text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
            {loading ? (
              <tr>
                <td colSpan="8" className="px-6 py-16 text-center text-sm text-gray-500 dark:text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    {t('subscriptions.loading')}
                  </div>
                </td>
              </tr>
            ) : subscriptions.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-16 text-center text-sm text-gray-500 dark:text-slate-400">
                  {t('subscriptions.no_results')}
                </td>
              </tr>
            ) : (
              subscriptions.map((sub) => {
                const status = statusConfig[sub.status] || statusConfig.pending;
                const productName = sub.product?.name || t('subscriptions.product_unavailable');

                return (
                  <tr key={sub.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/30 dark:to-blue-900/30 flex items-center justify-center text-indigo-700 dark:text-indigo-200 font-semibold text-sm">
                          {sub.client?.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{sub.client?.name || t('subscriptions.unknown_client')}</p>
                          <p className="text-xs text-gray-400 dark:text-slate-400">ID #{sub.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-800 dark:text-slate-200">{productName}</p>
                      <p className="text-xs text-gray-400 dark:text-slate-400">{typeof sub.product?.price !== 'undefined' ? formatCurrency(sub.product.price) : '-'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700 dark:text-slate-300">{sub.plan_name ? t('plans.' + sub.plan_name) : '-'}</p>
                      <p className="text-xs text-gray-400 dark:text-slate-400">{sub.subscription_number || ''}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 text-xs font-medium">
                        <Sparkles className="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
                        {sub.type === 'yearly' ? t('subscriptions.yearly') : t('subscriptions.monthly')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">
                      <div>{formatLocalDate(sub.start_date)}</div>
                      <div className="text-xs text-gray-400 dark:text-slate-400">→ {formatLocalDate(sub.end_date)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${status.bg} ${status.text} ring-1 ${status.ring} ${status.darkBg || ''} ${status.darkText || ''} ${status.darkRing || ''}`}>
                        <span className={`w-2 h-2 rounded-full ${status.dot} ${status.darkDot || ''}`} />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-gray-500 dark:text-slate-400">{sub.source || 'manual'}</span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button onClick={() => onView(sub)} className="p-2 rounded-lg text-gray-400 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all" title={t('subscriptions.view_details')}>
                        <Eye className="w-4 h-4" />
                      </button>
                      <PermissionGuard action="edit"><button onClick={() => onEdit(sub)} className="p-2 rounded-lg text-gray-400 dark:text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-all" title={t('common.edit')}>
                        <Edit2 className="w-4 h-4" />
                      </button></PermissionGuard>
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
