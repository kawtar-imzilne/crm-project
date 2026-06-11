import { useEffect, useState } from 'react';
import { getInvoices } from '../../services/invoiceService';
import {
  X, CreditCard, Calendar, Clock, User, Package, Tag,
  CheckCircle, AlertCircle, FileText, Building2, Mail, Phone,
  DollarSign, Percent, Calculator, Hash, Activity
} from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";
import { getSubscription } from '../../services/subscriptionService';

export default function SubscriptionDetail({ subscription, onClose, onRefresh }) {
  const { t, formatDate, formatCurrency, formatDateTime } = useSettings();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sub, setSub] = useState(subscription);

  useEffect(() => {
    if (subscription?.id) {
      loadData();
    }
  }, [subscription?.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subRes, invRes] = await Promise.all([
        getSubscription(subscription.id),
        getInvoices({ subscription_id: subscription.id }),
      ]);
      setSub(subRes.data?.data || subRes.data || subscription);
      setInvoices(invRes.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!sub) return null;

  const formatLocalDate = (date) => {
    if (!date) return t('common.not_specified');
    return formatDate(date);
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      expired: 'bg-rose-100 text-rose-700 border-rose-200',
      cancelled: 'bg-gray-100 text-gray-700 border-gray-200',
      pending: 'bg-amber-100 text-amber-700 border-amber-200',
    };
    return colors[status] || colors.pending;
  };

  const getInvoiceStatusBadge = (status) => {
    const config = {
      paid: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      sent: 'bg-blue-100 text-blue-700',
      overdue: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-700',
    };
    const labels = {
      paid: t('status.paid'), pending: t('status.pending'),
      sent: t('status.sent'), overdue: t('status.overdue'),
      cancelled: t('status.cancelled'),
    };
    return <span className={`px-2 py-1 rounded-lg text-xs font-medium ${config[status] || config.pending}`}>{labels[status] || status}</span>;
  };

  const daysLeft = sub.end_date ? Math.ceil((new Date(sub.end_date) - new Date()) / (1000 * 60 * 60 * 24)) : null;
  const isExpiringSoon = daysLeft !== null && daysLeft <= 7 && daysLeft > 0 && sub.status === 'active';

  const statusLabels = { active: t('status.active'), expired: t('status.expired'), cancelled: t('status.cancelled'), pending: t('status.pending') };
  const typeLabels = { monthly: t('subscriptions.monthly'), yearly: t('subscriptions.yearly') };

  const Card = ({ icon: Icon, color, label, children }) => (
    <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4 hover:shadow-md transition dark:bg-slate-800/40">
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${color} bg-opacity-10`}>
          <Icon className={`w-4 h-4 ${color.replace('bg-', 'text-').replace('-50', '-500')}`} />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">{label}</p>
          {children}
        </div>
      </div>
    </div>
  );

  const client = sub.client || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-800/95 shadow-2xl animate-slideUp">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{t('subscriptions.details')}</h2>
                  <p className="text-blue-100 text-sm mt-1">
                    {sub.subscription_number || `#${sub.id}`} &middot; {t('subscriptions.created_on')} {formatLocalDate(sub.created_at)}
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
          {/* Customer Information */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/30">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-500/10"><User className="w-5 h-5 text-blue-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">{t('invoices.customer_info')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card icon={User} color="bg-blue-50" label={t('common.name')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{client.name || '\u2014'}</p>
              </Card>
              <Card icon={Building2} color="bg-violet-50" label={t('common.company')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{client.company || client.company_name || '\u2014'}</p>
              </Card>
              <Card icon={Mail} color="bg-green-50" label={t('common.email')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{client.contact_email || client.email || '\u2014'}</p>
              </Card>
              <Card icon={Phone} color="bg-amber-50" label={t('common.phone')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{client.contact_phone || client.phone || '\u2014'}</p>
              </Card>
            </div>
          </div>

          {/* Subscription Information */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/30">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10"><Package className="w-5 h-5 text-indigo-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">{t('subscriptions.info')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card icon={Hash} color="bg-slate-50" label={t('subscriptions.subscription_number')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.subscription_number || `#${sub.id}`}</p>
              </Card>
              <Card icon={Package} color="bg-purple-50" label={t('common.product')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.product?.name || '\u2014'}</p>
                {sub.product?.type && (
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${
                    sub.product.type === 'service' ? 'bg-purple-50 text-purple-700 ring-1 ring-purple-200' : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                  }`}>
                    {sub.product.type === 'service' ? t('products.type_service') : t('products.type_product')}
                  </span>
                )}
              </Card>
              <Card icon={Tag} color="bg-cyan-50" label={t('subscriptions.plan')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.plan_name ? t('plans.' + sub.plan_name) : '\u2014'}</p>
              </Card>
              <Card icon={Calendar} color="bg-amber-50" label={t('common.type')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{typeLabels[sub.type] || sub.type}</p>
              </Card>
              <Card icon={Calendar} color="bg-green-50" label={t('subscriptions.start_date')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{formatLocalDate(sub.start_date)}</p>
              </Card>
              <Card icon={Clock} color="bg-orange-50" label={t('subscriptions.renewal_date')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{formatLocalDate(sub.renewal_date)}</p>
              </Card>
              <Card icon={Clock} color="bg-red-50" label={t('subscriptions.end_date')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{formatLocalDate(sub.end_date)}</p>
                {isExpiringSoon && <p className="text-xs text-orange-600 mt-1">{t('subscriptions.expires_in')} {daysLeft} {t('common.days')}</p>}
              </Card>
              <Card icon={CheckCircle} color="bg-emerald-50" label={t('common.status')}>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ring-1 ${getStatusColor(sub.status)}`}>
                  {statusLabels[sub.status] || sub.status}
                </span>
              </Card>
              <Card icon={Tag} color="bg-sky-50" label={t('subscriptions.source')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.source || 'manual'}</p>
              </Card>
              <Card icon={Tag} color="bg-slate-50" label={t('subscriptions.origin')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.origin || 'manual'}</p>
              </Card>
              <Card icon={CheckCircle} color="bg-teal-50" label={t('subscriptions.auto_renew')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.auto_renew ? 'Yes' : 'No'}</p>
              </Card>
            </div>
          </div>

          {/* Financial Information */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/30">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10"><DollarSign className="w-5 h-5 text-emerald-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">{t('subscriptions.financial_summary')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card icon={DollarSign} color="bg-blue-50" label={t('subscriptions.price')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{formatCurrency(sub.product?.price || 0)}</p>
              </Card>
              <Card icon={Percent} color="bg-rose-50" label={t('subscriptions.discount')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.discount ? formatCurrency(sub.discount) : '\u2014'}</p>
              </Card>
              <Card icon={Calculator} color="bg-amber-50" label={t('subscriptions.tax')}>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.tax ? formatCurrency(sub.tax) : '\u2014'}</p>
              </Card>
              <Card icon={CreditCard} color="bg-emerald-50" label={t('subscriptions.total_amount')}>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(sub.total_amount || sub.product?.price || 0)}</p>
              </Card>
            </div>
          </div>

          {/* Related Invoices */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/30">
              <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-500/10"><FileText className="w-5 h-5 text-orange-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">{t('subscriptions.related_invoices')}</h3>
            </div>
            {loading ? (
              <div className="text-center py-8 dark:text-slate-400">{t('subscriptions.loading_invoices')}</div>
            ) : invoices.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-slate-400">{t('subscriptions.no_invoices')}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">{t('invoices.number_column')}</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">{t('invoices.amount_column')}</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">{t('invoices.issue_date')}</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">{t('invoices.due_date')}</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold dark:text-slate-300">{t('invoices.status_column')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700/30">
                    {invoices.map(inv => (
                      <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition">
                        <td className="px-4 py-3 dark:text-slate-300">{inv.invoice_number || `#${inv.id}`}</td>
                        <td className="px-4 py-3 font-medium dark:text-slate-200">{formatCurrency(inv.amount)}</td>
                        <td className="px-4 py-3 dark:text-slate-300">{formatDate(inv.issued_date)}</td>
                        <td className="px-4 py-3 dark:text-slate-300">{formatDate(inv.due_date)}</td>
                        <td className="px-4 py-3">{getInvoiceStatusBadge(inv.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Activity History */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/30">
              <div className="p-2 rounded-xl bg-gray-50 dark:bg-gray-500/10"><Activity className="w-5 h-5 text-gray-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-200">{t('subscriptions.activity_history')}</h3>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-700/30">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{t('subscriptions.created')}</p>
                  <p className="text-xs text-gray-500">{formatLocalDate(sub.created_at)}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700">{t('status.completed')}</span>
              </div>
              {sub.histories?.map((h, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-700/30">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {t('subscriptions.status_changed')}: {h.old_status || '\u2014'} \u2192 {h.new_status || '\u2014'}
                    </p>
                    <p className="text-xs text-gray-500">{h.changed_at ? formatDate(h.changed_at) : ''}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700">{h.new_status}</span>
                </div>
              ))}
              {(!sub.histories || sub.histories.length === 0) && (
                <p className="text-sm text-gray-400 text-center py-4">{t('subscriptions.no_history')}</p>
              )}
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 dark:bg-slate-800/90 border-t border-gray-200 dark:border-slate-700/50 px-8 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border-2 border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-slate-200 font-medium hover:bg-gray-50 dark:hover:bg-slate-600 hover:border-gray-400 dark:hover:border-slate-500 transition"
          >
            {t('common.close')}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-slideUp { animation: slideUp 0.4s ease-out; }
      `}</style>
    </div>
  );
}
