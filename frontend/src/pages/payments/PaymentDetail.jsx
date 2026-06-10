import { useState, useEffect } from 'react';
import { getPayment } from '../../services/paymentService';
import {
  CreditCard, X, FileText, Calendar, DollarSign, User, Building2,
  Hash, CheckCircle, AlertCircle, Activity, Mail
} from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

export default function PaymentDetail({ payment, onClose, onRefresh }) {
  const { t, formatDate, formatCurrency, formatDateTime } = useSettings();
  const [detail, setDetail] = useState(payment);

  useEffect(() => {
    if (payment?.id) {
      loadPayment();
    }
  }, [payment?.id]);

  const loadPayment = async () => {
    try {
      const res = await getPayment(payment.id);
      setDetail(res.data?.data || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!detail) return null;

  const getStatusBadge = (status) => {
    const config = {
      paid: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      failed: 'bg-red-100 text-red-700',
      refunded: 'bg-purple-100 text-purple-700',
    };
    const labels = {
      paid: t('status.paid'), pending: t('status.pending'),
      failed: t('status.failed'), refunded: t('status.refunded'),
    };
    return <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${config[status] || config.pending}`}>{labels[status] || status}</span>;
  };

  const paymentMethodLabel = (method) => {
    const labels = { cash: t('payments.cash'), bank: t('payments.bank'), card: t('payments.card') };
    return labels[method] || method;
  };

  const inv = detail.invoice || {};
  const client = detail.client || inv.client || {};

  const Card = ({ icon: Icon, color, label, children }) => (
    <div className="rounded-xl border border-gray-200 dark:border-slate-700/50 p-4">
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className={`w-4 h-4 ${color.replace('bg-', 'text-').replace('-50', '-500')}`} />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500 dark:text-slate-400">{label}</p>
          {children}
        </div>
      </div>
    </div>
  );

  const activityLogs = detail.activity_logs || [];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-auto backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl animate-slideUp max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{detail.payment_number || `#${detail.id}`}</h2>
                  <p className="text-blue-100 text-sm">{t('payments.client_column')}: {client.name}</p>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Payment Information */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100">
              <div className="p-2 rounded-xl bg-green-50"><CreditCard className="w-5 h-5 text-green-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800">{t('payments.payment_info')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card icon={Hash} color="bg-slate-50" label={t('payments.number_column')}>
                <p className="text-sm font-medium text-gray-900">{detail.payment_number || `#${detail.id}`}</p>
              </Card>
              <Card icon={DollarSign} color="bg-emerald-50" label={t('payments.amount_column')}>
                <p className="text-sm font-semibold text-gray-900">{formatCurrency(detail.amount)}</p>
              </Card>
              <Card icon={CreditCard} color="bg-purple-50" label={t('payments.method_column')}>
                <p className="text-sm font-medium text-gray-900">{paymentMethodLabel(detail.payment_method)}</p>
              </Card>
              <Card icon={Calendar} color="bg-orange-50" label={t('payments.date_column')}>
                <p className="text-sm font-medium text-gray-900">{formatDate(detail.payment_date)}</p>
              </Card>
              <Card icon={CheckCircle} color="bg-emerald-50" label={t('common.status')}>
                {getStatusBadge(detail.status)}
              </Card>
              {detail.transaction_id && (
                <Card icon={Hash} color="bg-cyan-50" label={t('payments.transaction_id')}>
                  <p className="text-sm font-medium text-gray-900">{detail.transaction_id}</p>
                </Card>
              )}
            </div>
          </div>

          {/* Linked Invoice */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100">
              <div className="p-2 rounded-xl bg-indigo-50"><FileText className="w-5 h-5 text-indigo-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800">{t('payments.linked_invoice')}</h3>
            </div>
            {inv.id ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card icon={FileText} color="bg-slate-50" label={t('invoices.number_column')}>
                  <p className="text-sm font-medium text-gray-900">{inv.invoice_number || `#${inv.id}`}</p>
                </Card>
                <Card icon={DollarSign} color="bg-amber-50" label={t('invoices.total_amount')}>
                  <p className="text-sm font-medium text-gray-900">{formatCurrency(inv.total_amount)}</p>
                </Card>
                <Card icon={CheckCircle} color="bg-blue-50" label={t('invoices.status_column')}>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    inv.status === 'paid' ? 'bg-green-100 text-green-700' :
                    inv.status === 'overdue' ? 'bg-red-100 text-red-700' :
                    inv.status === 'sent' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {inv.status === 'paid' ? t('status.paid') :
                     inv.status === 'overdue' ? t('status.overdue') :
                     inv.status === 'sent' ? t('status.sent') : t('status.pending')}
                  </span>
                </Card>
              </div>
            ) : (
              <div className="text-center py-4 text-gray-400 text-sm">{t('common.not_specified')}</div>
            )}
          </div>

          {/* Customer Information */}
          {client.name && (
            <div>
              <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100">
                <div className="p-2 rounded-xl bg-blue-50"><User className="w-5 h-5 text-blue-500" /></div>
                <h3 className="text-lg font-semibold text-gray-800">{t('invoices.customer_info')}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card icon={User} color="bg-blue-50" label={t('common.name')}>
                  <p className="text-sm font-medium text-gray-900">{client.name || '\u2014'}</p>
                </Card>
                <Card icon={Building2} color="bg-violet-50" label={t('common.company')}>
                  <p className="text-sm font-medium text-gray-900">{client.company || client.company_name || '\u2014'}</p>
                </Card>
                <Card icon={Mail} color="bg-green-50" label={t('common.email')}>
                  <p className="text-sm font-medium text-gray-900">{client.contact_email || client.email || '\u2014'}</p>
                </Card>
              </div>
            </div>
          )}

          {/* Notes */}
          {detail.notes && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('common.notes')}</h3>
              <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-4">{detail.notes}</p>
            </div>
          )}

          {/* Activity History */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100">
              <div className="p-2 rounded-xl bg-gray-50"><Activity className="w-5 h-5 text-gray-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800">{t('invoices.activity_history')}</h3>
            </div>
            {activityLogs.length > 0 ? (
              <div className="space-y-2">
                {activityLogs.map((log, i) => (
                  <div key={log.id || i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{log.description || log.event}</p>
                      <p className="text-xs text-gray-500">{log.causer_name ? `${t('common.by')} ${log.causer_name}` : ''}</p>
                    </div>
                    <span className="text-xs text-gray-400">{formatDateTime(log.created_at || log.sent_at)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-400 text-sm">{t('invoices.no_activity')}</div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-4 flex justify-end">
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 transition">
            {t('common.close')}
          </button>
        </div>
      </div>

      <style>{'@keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } } .animate-slideUp { animation: slideUp 0.4s ease-out; }'}</style>
    </div>
  );
}
