import { useState, useEffect } from 'react';
import { getInvoice, sendInvoiceByEmail, downloadInvoicePdf } from '../../services/invoiceService';
import {
  CreditCard, Download, X, FileText, Calendar, Clock, AlertCircle,
  User, Package, Tag, Hash, DollarSign, Mail, Send, CheckCircle,
  Activity, Building2, Phone
} from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";
import PaymentForm from './PaymentForm';
import { useToast } from '../../hooks/useToast';

export default function InvoiceDetail({ invoice, onClose, onRefresh }) {
  const { t, formatDate, formatCurrency } = useSettings();
  const toast = useToast();
  const [detailedInvoice, setDetailedInvoice] = useState(invoice);
  const [showPayment, setShowPayment] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (invoice?.id) {
      loadInvoice();
    }
  }, [invoice?.id]);

  useEffect(() => {
    if (detailedInvoice?.client?.contact_email) {
      setEmailAddress(detailedInvoice.client.contact_email);
    }
  }, [detailedInvoice]);

  const loadInvoice = async () => {
    try {
      const res = await getInvoice(invoice.id);
      setDetailedInvoice(res.data?.data || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!detailedInvoice) return null;

  const totalPaid = detailedInvoice.payments?.reduce((sum, p) => sum + parseFloat(p.amount), 0) || 0;
  const remaining = detailedInvoice.total_amount - totalPaid;
  const isOverdue = detailedInvoice.status === 'pending' && detailedInvoice.due_date && new Date(detailedInvoice.due_date) < new Date();
  const sub = detailedInvoice.subscription || {};
  const client = detailedInvoice.client || {};

  const getStatusBadge = (status) => {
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
    return <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${config[status] || config.pending}`}>{labels[status] || status}</span>;
  };

  const paymentMethodLabel = (method) => {
    const labels = { cash: t('payments.cash'), bank: t('payments.bank'), card: t('payments.card') };
    return labels[method] || method;
  };

  const handleSendEmail = async () => {
    if (!emailAddress) return;
    setSending(true);
    try {
      const payload = { email: emailAddress };
      await sendInvoiceByEmail(detailedInvoice.id, payload);
      toast.success(t('invoices.email_sent'));
      setShowEmailModal(false);
      loadInvoice();
    } catch (err) {
      const data = err.response?.data;
      if (data?.requires_email) {
        setShowEmailModal(true);
      } else {
        toast.error(data?.error || t('invoices.email_error'));
      }
    } finally {
      setSending(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      const response = await downloadInvoicePdf(detailedInvoice.id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${detailedInvoice.invoice_number || `INV-${detailedInvoice.id}`}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(t('invoices.pdf_error'));
    }
  };

  const handleSendClick = () => {
    const customerEmail = detailedInvoice.client?.contact_email || '';
    setEmailAddress(customerEmail);
    setShowEmailModal(true);
  };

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

  // Activity & email logs
  const emailLogs = detailedInvoice.activity_logs?.filter(log => log.event === 'email_sent') || [];
  const activityLogs = detailedInvoice.activity_logs || [];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-auto backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-5xl w-full shadow-2xl animate-slideUp max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{detailedInvoice.invoice_number || `#${detailedInvoice.id}`}</h2>
                  <p className="text-blue-100 text-sm">{t('invoices.client_column')}: {client.name}</p>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"><X className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-8 pt-6 flex gap-3">
          {detailedInvoice.status !== 'paid' && (
            <button onClick={() => setShowPayment(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-sm text-sm font-medium">
              <CreditCard size={16} /> {t('invoices.record_payment')}
            </button>
          )}
          <button onClick={handleDownloadPdf} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition text-sm font-medium">
            <Download size={16} /> {t('invoices.download_pdf')}
          </button>
          <button onClick={handleSendClick} className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition shadow-sm text-sm font-medium">
            <Send size={16} /> {t('invoices.send_email')}
          </button>
        </div>

        <div className="p-8 space-y-8">
          {/* Invoice Information */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100">
              <div className="p-2 rounded-xl bg-indigo-50"><FileText className="w-5 h-5 text-indigo-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800">{t('invoices.info')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card icon={Hash} color="bg-slate-50" label={t('invoices.number_column')}>
                <p className="text-sm font-medium text-gray-900">{detailedInvoice.invoice_number || `#${detailedInvoice.id}`}</p>
              </Card>
              <Card icon={User} color="bg-blue-50" label={t('invoices.client_column')}>
                <p className="text-sm font-medium text-gray-900">{client.name || '\u2014'}</p>
              </Card>
              <Card icon={Package} color="bg-purple-50" label={t('invoices.linked_subscription')}>
                <p className="text-sm font-medium text-gray-900">{sub.subscription_number || '\u2014'}</p>
              </Card>
              <Card icon={Tag} color="bg-cyan-50" label={t('common.product')}>
                <p className="text-sm font-medium text-gray-900">{sub.product?.name || (detailedInvoice.items?.[0]?.product?.name) || '\u2014'}</p>
              </Card>
              <Card icon={Tag} color="bg-teal-50" label={t('subscriptions.plan')}>
                <p className="text-sm font-medium text-gray-900">{sub.plan_name ? t('plans.' + sub.plan_name) : '\u2014'}</p>
              </Card>
              <Card icon={DollarSign} color="bg-amber-50" label={t('invoices.amount_before_tax')}>
                <p className="text-sm font-medium text-gray-900">{formatCurrency(detailedInvoice.total_amount)}</p>
              </Card>
              <Card icon={DollarSign} color="bg-rose-50" label={t('subscriptions.tax')}>
                <p className="text-sm font-medium text-gray-900">{sub.tax ? formatCurrency(sub.tax) : '\u2014'}</p>
              </Card>
              <Card icon={DollarSign} color="bg-emerald-50" label={t('invoices.total_amount')}>
                <p className="text-sm font-semibold text-gray-900">{formatCurrency(detailedInvoice.total_amount)}</p>
              </Card>
              <Card icon={Calendar} color="bg-green-50" label={t('invoices.issue_date')}>
                <p className="text-sm font-medium text-gray-900">{formatDate(detailedInvoice.issued_date)}</p>
              </Card>
              <Card icon={Clock} color="bg-orange-50" label={t('invoices.due_date')}>
                <p className="text-sm font-medium text-gray-900">{formatDate(detailedInvoice.due_date)}</p>
                {isOverdue && <p className="text-xs text-red-600 mt-1">{t('invoices.overdue_label')}</p>}
              </Card>
              <Card icon={CheckCircle} color="bg-emerald-50" label={t('common.status')}>
                {getStatusBadge(detailedInvoice.status)}
              </Card>
            </div>
          </div>

          {/* Invoice Items */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-gray-500" /> {t('invoices.items_detail')}
            </h3>
            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t('common.product')}</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">{t('common.qty')}</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">{t('common.unit_price')}</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">{t('common.total')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {detailedInvoice.items?.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{item.product?.name || t('common.product')}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 text-right">{item.quantity}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 text-right">{formatCurrency(item.price)}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{formatCurrency(item.quantity * item.price)}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50 font-semibold">
                    <td colSpan="3" className="px-4 py-3 text-sm text-gray-700 text-right">{t('common.total')}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 text-right">{formatCurrency(detailedInvoice.total_amount)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Related Payments */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100">
              <div className="p-2 rounded-xl bg-green-50"><CreditCard className="w-5 h-5 text-green-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800">{t('invoices.related_payments')}</h3>
            </div>
            {detailedInvoice.payments?.length > 0 ? (
              <div className="space-y-2">
                {detailedInvoice.payments.map(p => (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{p.payment_number || `#${p.id}`}</p>
                      <p className="text-xs text-gray-500">{paymentMethodLabel(p.payment_method)} &middot; {formatDate(p.payment_date)}</p>
                      {p.notes && <p className="text-xs text-gray-400 mt-0.5">{p.notes}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">{formatCurrency(p.amount)}</p>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        p.status === 'paid' ? 'bg-green-100 text-green-700' :
                        p.status === 'failed' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {p.status === 'paid' ? t('status.paid') : p.status === 'failed' ? t('status.failed') : t('status.pending')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-xl">
                <CreditCard className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">{t('invoices.no_payments')}</p>
              </div>
            )}
          </div>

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
                    <span className="text-xs text-gray-400">{formatDate(log.created_at || log.sent_at)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-400 text-sm">{t('invoices.no_activity')}</div>
            )}
          </div>

          {/* Email History */}
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100">
              <div className="p-2 rounded-xl bg-indigo-50"><Mail className="w-5 h-5 text-indigo-500" /></div>
              <h3 className="text-lg font-semibold text-gray-800">{t('invoices.email_history')}</h3>
            </div>
            {emailLogs.length > 0 ? (
              <div className="space-y-2">
                {emailLogs.map((log, i) => (
                  <div key={log.id || i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-indigo-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{log.recipient || t('common.not_specified')}</p>
                        <p className="text-xs text-gray-500">{t('invoices.sent_by')}: {log.causer_name || t('common.system')}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{formatDate(log.sent_at || log.created_at)}</p>
                      <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> {t('invoices.delivered')}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-400 text-sm">{t('invoices.no_email_history')}</div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-4 flex justify-end">
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 transition">
            {t('common.close')}
          </button>
        </div>
      </div>

      {/* Payment Form Modal */}
      {showPayment && (
        <PaymentForm
          invoice={detailedInvoice}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            loadInvoice();
            if (onRefresh) onRefresh();
          }}
        />
      )}

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-slideUp">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-indigo-50"><Mail className="w-5 h-5 text-indigo-500" /></div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{t('invoices.send_email')}</h3>
                <p className="text-xs text-gray-500">{detailedInvoice.invoice_number}</p>
              </div>
            </div>

            {emailAddress ? (
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-2">
                  {t('invoices.send_to')}:
                </p>
                <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl border border-gray-200">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-900">{emailAddress}</span>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-500 mb-4">{t('invoices.email_placeholder')}</p>
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder={t('invoices.email_placeholder')}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm mb-4"
                />
              </>
            )}

            <div className="flex justify-end gap-3">
              <button onClick={() => setShowEmailModal(false)} className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 text-sm">
                {t('common.cancel')}
              </button>
              <button onClick={handleSendEmail} disabled={sending || !emailAddress} className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium flex items-center gap-2">
                {sending ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                {t('invoices.send')}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{'@keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } } .animate-slideUp { animation: slideUp 0.4s ease-out; }'}</style>
    </div>
  );
}
