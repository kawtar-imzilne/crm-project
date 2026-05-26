// src/pages/invoices/PaymentForm.jsx
import { useState } from 'react';
import { addPayment } from '../../services/invoiceService';

export default function PaymentForm({ invoice, onClose, onSuccess }) {
  const [amount, setAmount] = useState(invoice.total_amount);
  const [method, setMethod] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addPayment(invoice.id, { amount, payment_method: method, payment_date: date });
      onSuccess(); // Ferme le modal et recharge les données
    } catch (err) {
      console.error(err);
      alert('Erreur lors de l’enregistrement du paiement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6">
        <h3 className="text-lg font-bold mb-4">Paiement de la facture #{invoice.id}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Montant (MAD)</label>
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
            <label className="block text-sm font-medium mb-1">Mode de paiement</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              required
              className="w-full p-2 border rounded-lg"
            >
              <option value="">Sélectionner</option>
              <option value="cash">Espèces</option>
              <option value="bank">Virement bancaire</option>
              <option value="card">Carte bancaire</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date du paiement</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full p-2 border rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg">Annuler</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded-lg">
              {loading ? 'Enregistrement...' : 'Enregistrer le paiement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}