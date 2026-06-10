import { useState } from 'react';
import { addPayment } from '../../services/invoiceService';
import { X, CreditCard, CheckCircle2, AlertCircle, Calendar, Banknote, FileText } from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";

const PAYMENT_METHODS = (t) => [
  { value: 'cash', label: t('payments.cash'), icon: Banknote },
  { value: 'bank', label: t('payments.bank'), icon: CreditCard },
  { value: 'card', label: t('payments.card'), icon: CreditCard },
  { value: 'stripe', label: 'Stripe', icon: CreditCard },
  { value: 'paypal', label: 'PayPal', icon: CreditCard },
  { value: 'bank_transfer', label: 'Bank Transfer', icon: CreditCard },
];

export default function RecordPaymentModal({ invoice, onClose, onSaved }) {
  const { t, formatDate, formatCurrency } = useSettings();
  const amountDefault = Number(invoice?.total_amount || 0);
  const [amount, setAmount] = useState(amountDefault);
  const [method, setMethod] = useState('cash');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const methods = PAYMENT_METHODS(t);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!amount || amount <= 0) {
      setError(t('subscriptions.invalid_amount'));
      return;
    }
    setLoading(true);
    try {
      await addPayment(invoice.id, {
        amount,
        payment_method: method,
        payment_date: `${paymentDate}T00:00:00`,
        notes: notes || null,
      });
      setSuccess(true);
      setTimeout(() => {
        onSaved();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || t('subscriptions.payment_save_error'));
    } finally {
      setLoading(false);
    }
  };

  const selectedMethod = methods.find(m => m.value === method);
  const isFullPayment = parseFloat(amount) >= parseFloat(invoice?.total_amount || 0);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <CreditCard className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{t('subscriptions.record_payment')}</h2>
              <p className="text-xs text-gray-500">{invoice.invoice_number || `#${invoice.id}`}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition text-gray-600">✕</button>
        </div>

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn">
            <CheckCircle2 className="text-green-500" size={20} />
            <span className="text-green-700 font-medium">{t('subscriptions.payment_recorded')} ✓</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3">
            <AlertCircle className="text-red-500" size={20} />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="p-4 rounded-lg border border-gray-200">
            <h3 className="flex items-center gap-2 text-blue-700 font-bold mb-4">
              <CreditCard size={20} /> {t('subscriptions.payment_info')}
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('common.amount')} <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-indigo-300 transition">
                  <span className="text-gray-500 font-semibold">€</span>
                  <input
                    type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))}
                    min="0.01" step="0.01" className="w-full bg-transparent outline-none text-gray-700 font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  {t('payments.payment_method')} <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-indigo-300 transition">
                  {selectedMethod?.icon && <selectedMethod.icon className="text-indigo-500 flex-shrink-0" size={18} />}
                  <select value={method} onChange={(e) => setMethod(e.target.value)} className="w-full bg-transparent outline-none text-gray-700">
                    {methods.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-green-100">
            <h3 className="flex items-center gap-2 text-green-700 font-bold mb-4">
              <Calendar size={20} /> {t('payments.date_column')}
            </h3>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-indigo-300 transition">
              <Calendar className="text-blue-500 flex-shrink-0" size={18} />
              <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className="w-full bg-transparent outline-none text-gray-700" />
            </div>
          </div>

          <div className="p-4 rounded-lg border border-gray-100">
            <h3 className="flex items-center gap-2 text-gray-700 font-bold mb-4">
              <FileText size={20} /> Notes
            </h3>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
              rows="2" placeholder="Payment notes..." className="w-full px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-indigo-300 transition outline-none text-sm" />
          </div>

          <div className="p-4 rounded-lg border border-purple-100">
            <h3 className="flex items-center gap-2 text-purple-700 font-bold mb-4">
              <CreditCard size={20} /> {t('subscriptions.invoice_summary')}
            </h3>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">{t('invoices.total_amount')}</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(invoice.total_amount)}</p>
                {isFullPayment && (
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Full payment - subscription will be activated
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">{t('subscriptions.current_status')}</p>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {invoice.status === 'paid' ? t('status.paid') : t('status.unpaid')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={onClose} disabled={loading} className="px-5 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50">
              {t('common.cancel')}
            </button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> {t('common.saving')}...</>
              ) : (
                <><CheckCircle2 size={18} /> {t('subscriptions.record_payment')}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
