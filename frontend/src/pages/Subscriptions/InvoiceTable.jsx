import { useState } from 'react';
import { Eye, Download, CreditCard, AlertTriangle, Send, Mail, CheckCircle2 } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";
import api from '../../services/api';

const STATUS_CONFIG = (t) => ({
  draft: { label: t('invoices.draft'), bg: 'bg-slate-50', text: 'text-slate-700', ring: 'ring-slate-200', darkBg: 'dark:bg-slate-800/40', darkText: 'dark:text-slate-300', darkRing: 'dark:ring-slate-700/50' },
  sent: { label: t('invoices.sent'), bg: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200', darkBg: 'dark:bg-blue-900/40', darkText: 'dark:text-blue-300', darkRing: 'dark:ring-blue-700/50' },
  paid: { label: t('status.paid'), bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', darkBg: 'dark:bg-emerald-900/40', darkText: 'dark:text-emerald-300', darkRing: 'dark:ring-emerald-700/50' },
  overdue: { label: t('invoices.overdue'), bg: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200', darkBg: 'dark:bg-rose-900/40', darkText: 'dark:text-rose-300', darkRing: 'dark:ring-rose-700/50' },
  cancelled: { label: t('invoices.cancelled'), bg: 'bg-slate-100', text: 'text-slate-600', ring: 'ring-slate-200', darkBg: 'dark:bg-slate-800/60', darkText: 'dark:text-slate-400', darkRing: 'dark:ring-slate-700/50' },
  pending: { label: t('status.pending'), bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', darkBg: 'dark:bg-amber-900/40', darkText: 'dark:text-amber-300', darkRing: 'dark:ring-amber-700/50' },
});

export default function InvoiceTable({ invoices, loading, onView, onExport, onRecordPayment }) {
  const { t, formatDate, formatCurrency } = useSettings();
  const [sendingEmail, setSendingEmail] = useState(null);
  const [emailStatus, setEmailStatus] = useState('');

  const statusConfig = STATUS_CONFIG(t);

  const handleSendEmail = async (invoice) => {
    const email = prompt(t('invoices.enter_email'), invoice.client?.email || '');
    if (!email) return;

    setSendingEmail(invoice.id);
    setEmailStatus('');
    try {
      await api.post(`/invoices/${invoice.id}/send-email`, { email });
      setEmailStatus('sent');
      setTimeout(() => setEmailStatus(''), 3000);
    } catch {
      alert(t('invoices.email_error'));
    } finally {
      setSendingEmail(null);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800/40 rounded-2xl border border-gray-200 dark:border-slate-700/50 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700/30 bg-gray-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t('subscriptions.invoice_table')}</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">{t('subscriptions.payment_tracking')}</p>
        </div>
        <div className="flex items-center gap-3">
          {emailStatus === 'sent' && (
            <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400 px-2 py-1 rounded-lg">
              <CheckCircle2 className="w-3 h-3" />
              Envoyé
            </span>
          )}
          <span className="text-sm text-gray-500 dark:text-slate-400">{invoices.length} {invoices.length > 1 ? t('invoices.found_plural') : t('invoices.found')}</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left">
          <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('invoices.invoice_number')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('payments.client_column')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">Abonnement</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('payments.amount_column')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('invoices.issue_date')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('invoices.due_date')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">{t('common.status')}</th>
              <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400 text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-700/30">
            {loading ? (
              <tr>
                <td colSpan="8" className="px-6 py-16 text-center text-sm text-gray-500 dark:text-slate-400">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    {t('invoices.loading')}
                  </div>
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-6 py-16 text-center text-sm text-gray-500 dark:text-slate-400">{t('invoices.no_invoices')}</td>
              </tr>
            ) : (
              invoices.map((invoice) => {
                const status = statusConfig[invoice.status] || statusConfig.draft;
                const overdue = invoice.status === 'overdue';

                return (
                  <tr key={invoice.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/20 transition-colors duration-150">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{invoice.invoice_number || `#${invoice.id}`}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">{invoice.client?.name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">
                      {invoice.subscription?.subscription_number || invoice.subscription_id ? `#${invoice.subscription_id}` : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(invoice.amount)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">{formatDate(invoice.issued_date)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-slate-400">{formatDate(invoice.due_date)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ring-1 ${status.bg} ${status.text} ${status.ring} ${status.darkBg || ''} ${status.darkText || ''} ${status.darkRing || ''}`}>
                        {overdue && <AlertTriangle className="w-3 h-3" />}
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button
                        onClick={() => onView(invoice)}
                        className="p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                        title={t('subscriptions.view_details')}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onExport(invoice)}
                        className="p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700/30 transition-all"
                        title={t('subscriptions.download_pdf')}
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleSendEmail(invoice)}
                        disabled={sendingEmail === invoice.id}
                        className="p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all disabled:opacity-40"
                        title={t('invoices.send_email')}
                      >
                        {sendingEmail === invoice.id ? (
                          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Mail className="w-4 h-4" />
                        )}
                      </button>
                      {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                        <button
                          onClick={() => onRecordPayment(invoice)}
                          className="p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all"
                          title={t('subscriptions.record_payment')}
                        >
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