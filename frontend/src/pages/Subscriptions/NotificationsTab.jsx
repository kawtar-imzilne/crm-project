import { BellRing, CheckCircle2, AlertTriangle, Clock3, Mail } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

const TYPE_CONFIG = (t) => ({
  payment_recorded: { label: t('subscriptions.payment_recorded'), color: 'bg-emerald-50', icon: CheckCircle2 },
  payment_overdue: { label: t('subscriptions.invoice_overdue'), color: 'bg-rose-50', icon: AlertTriangle },
  invoice_generated: { label: t('subscriptions.invoice_generated'), color: 'bg-blue-50', icon: Mail },
  subscription_expiring_soon: { label: t('subscriptions.expiring_soon'), color: 'bg-amber-50', icon: Clock3 },
});

export default function NotificationsTab({ notifications, unreadCount, onMarkRead, onMarkAllRead }) {
  const { t, formatDate, formatDateTime, formatCurrency, formatNumber } = useSettings();
  const typeConfig = TYPE_CONFIG(t);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-3xl shadow-sm p-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('subscriptions.notifications')}</p>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{t('subscriptions.activity_feed')}</h3>
        </div>
        <button onClick={onMarkAllRead} className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 transition text-sm font-medium">{t('subscriptions.mark_all_read')}</button>
      </div>

      <div className="grid gap-4">
        {notifications.length === 0 ? (
          <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-3xl shadow-sm p-8 text-center text-slate-500 dark:text-slate-400">
            <BellRing className="mx-auto mb-4 w-10 h-10 text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-slate-900 dark:text-white">{t('subscriptions.no_notifications')}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t('subscriptions.feed_auto_update')}</p>
          </div>
        ) : (
          notifications.map((item) => {
            const config = typeConfig[item.type] || typeConfig.invoice_generated;
            const Icon = config.icon;

            return (
              <div key={item.id} className={`bg-white dark:bg-slate-800/40 border ${item.read_at ? 'border-slate-100 dark:border-slate-700/50' : 'border-indigo-200 dark:border-indigo-800/50'} rounded-3xl shadow-sm p-5 flex items-start gap-4`}>
                <div className={`${config.color} p-3 rounded-2xl`}>
                  <Icon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title || config.label}</p>
                    <span className="text-xs text-slate-400 dark:text-slate-500">{formatDateTime(item.created_at || item.date)}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.message || item.data?.message || t('subscriptions.no_description')}</p>
                </div>
                {!item.read_at && (
                  <button onClick={() => onMarkRead(item)} className="text-slate-500 dark:text-slate-400 text-sm hover:text-indigo-600">{t('subscriptions.read')}</button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
