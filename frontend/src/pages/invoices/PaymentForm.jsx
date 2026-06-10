import { useState } from 'react';
import { addPayment } from '../../services/invoiceService';
import { useSettings } from "../../context/SettingsContext";

export default function PaymentForm({ invoice, onClose, onSuccess }) {
  const { t } = useSettings();
  const [amount, setAmount] = useState(invoice.total_amount);
  const [method, setMethod] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addPayment(invoice.id, { amount, payment_method: method, payment_date: date });
      onSuccess();
    } catch (err) {
      console.error(err);
      alert(t('payments.save_error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6">
        <h3 className="text-lg font-bold mb-4">{t('invoices.record_payment')} #{invoice.id}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('common.amount')} (MAD)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full p-2 border rounded-lg"
              step="0.01"
              min="0.01"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('payments.payment_method')}</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              required
              className="w-full p-2 border rounded-lg"
            >
              <option value="">{t('common.select')}</option>
              <option value="cash">{t('payments.cash')}</option>
              <option value="bank">{t('payments.bank')}</option>
              <option value="card">{t('payments.card')}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('payments.date_column')}</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full p-2 border rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg">{t('common.cancel')}</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded-lg">
              {loading ? t('common.saving') + '...' : t('invoices.record_payment')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
