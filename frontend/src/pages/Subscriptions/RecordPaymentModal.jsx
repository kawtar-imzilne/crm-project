import { useState } from 'react';
import { addPayment } from '../../services/invoiceService';
import { X, CreditCard, CheckCircle2, AlertCircle, Calendar, Banknote } from 'lucide-react';

const formatDateForInput = (value) => {
  if (!value) return new Date().toISOString().split('T')[0];
  try {
    return new Date(value).toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
};

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Espèces', icon: Banknote },
  { value: 'bank', label: 'Virement bancaire', icon: CreditCard },
  { value: 'card', label: 'Carte bancaire', icon: CreditCard },
  { value: 'visa', label: 'Visa', icon: CreditCard },
  { value: 'mastercard', label: 'Mastercard', icon: CreditCard },
];

export default function RecordPaymentModal({ invoice, onClose, onSaved }) {
  const amountDefault = Number(invoice?.total_amount || 0);
  const [amount, setAmount] = useState(amountDefault);
  const [method, setMethod] = useState('cash');
  const [paymentDate, setPaymentDate] = useState(formatDateForInput(invoice?.due_date));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!amount || amount <= 0) {
      setError('Montant invalide');
      return;
    }
    setLoading(true);
    try {
      await addPayment(invoice.id, { amount, payment_method: method, payment_date: `${paymentDate}T00:00:00` });
      setSuccess(true);
      setTimeout(() => {
        onSaved();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible d\'enregistrer le paiement.');
    } finally {
      setLoading(false);
    }
  };

  const selectedMethod = PAYMENT_METHODS.find(m => m.value === method);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* HEADER */}
        <div className="flex justify-between items-center px-6 py-5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
              <CreditCard className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Enregistrer un paiement</h2>
              <p className="text-xs text-gray-500">Facture #{invoice.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition text-gray-600">✕</button>
        </div>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center gap-3 animate-fadeIn">
            <CheckCircle2 className="text-green-500" size={20} />
            <span className="text-green-700 font-medium">Paiement enregistré avec succès ✓</span>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 flex items-center gap-3">
            <AlertCircle className="text-red-500" size={20} />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">

          {/* SECTION 1 - INFORMATIONS PAIEMENT */}
          <div className="p-4 rounded-lg border border-gray-200">
            <h3 className="flex items-center gap-2 text-blue-700 font-bold mb-4">
              <CreditCard size={20} />
              Informations paiement
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Montant <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-indigo-300 transition">
                  <span className="text-gray-500 font-semibold">DH</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    min="0.01"
                    step="0.01"
                    className="w-full bg-transparent outline-none text-gray-700 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Mode de paiement <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-indigo-300 transition">
                  {selectedMethod?.icon && <selectedMethod.icon className="text-indigo-500 flex-shrink-0" size={18} />}
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="w-full bg-transparent outline-none text-gray-700"
                  >
                    {PAYMENT_METHODS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2 - DATE */}
          <div className="p-4 rounded-lg border border-green-100">
            <h3 className="flex items-center gap-2 text-green-700 font-bold mb-4">
              <Calendar size={20} />
              Date du paiement
            </h3>

            <div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-indigo-300 transition">
                <Calendar className="text-blue-500 flex-shrink-0" size={18} />
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full bg-transparent outline-none text-gray-700"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3 - RÉSUMÉ FACTURE */}
          <div className="p-4 rounded-lg border border-purple-100">
            <h3 className="flex items-center gap-2 text-purple-700 font-bold mb-4">
              <CreditCard size={20} />
              Résumé facture
            </h3>

            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Total facture</p>
                <p className="text-xl font-bold text-gray-900">
                  {Number(invoice.total_amount || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Statut actuel</p>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {invoice.status === 'paid' ? 'Payée' : 'Impayée'}
                </span>
              </div>
            </div>
          </div>

          {/* BUTTONS */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Enregistrement...
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  Enregistrer le paiement
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}