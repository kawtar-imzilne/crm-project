import { useState, useEffect } from 'react';
import { getInvoice } from '../../services/invoiceService';
import { CreditCard, Download, X, FileText, Calendar, Clock, AlertCircle } from 'lucide-react';
import PaymentForm from './PaymentForm';

export default function InvoiceDetail({ invoice, onClose, onRefresh }) {
  const [detailedInvoice, setDetailedInvoice] = useState(invoice);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    if (invoice?.id) {
      getInvoice(invoice.id).then(res => {
        setDetailedInvoice(res.data);
      });
    }
  }, [invoice]);

  if (!detailedInvoice) return null;

  const totalPaid = detailedInvoice.payments?.reduce((sum, p) => sum + parseFloat(p.amount), 0) || 0;
  const remaining = detailedInvoice.total_amount - totalPaid;
  const isOverdue = detailedInvoice.status === 'pending' && detailedInvoice.due_date && detailedInvoice.due_date < new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl animate-slideUp">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold">Facture #{detailedInvoice.id}</h2>
              </div>
              <p className="text-blue-100 text-sm">Client: {detailedInvoice.client?.name}</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Infos générales en cartes */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase">Statut</p>
              <p className={`text-lg font-bold ${detailedInvoice.status === 'paid' ? 'text-emerald-600' : detailedInvoice.status === 'pending' ? 'text-amber-600' : 'text-gray-600'}`}>
                {detailedInvoice.status === 'paid' ? 'Payée' : detailedInvoice.status === 'pending' ? 'En attente' : 'Annulée'}
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase">Total TTC</p>
              <p className="text-lg font-bold text-slate-800">{detailedInvoice.total_amount?.toLocaleString()} MAD</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase">Reste à payer</p>
              <p className={`text-lg font-bold ${remaining > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{remaining.toLocaleString()} MAD</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase">Échéance</p>
              <p className={`text-lg font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-800'}`}>{detailedInvoice.due_date} {isOverdue && <span className="text-xs ml-1">(En retard)</span>}</p>
            </div>
          </div>

          {/* Lignes de facture */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Détail des prestations</h3>
            <table className="w-full border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-50">
                <tr><th className="px-4 py-2 text-left">Produit</th><th className="px-4 py-2 text-right">Qté</th><th className="px-4 py-2 text-right">Prix unit.</th><th className="px-4 py-2 text-right">Total</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {detailedInvoice.items?.map(item => (
                  <tr key={item.id}><td className="px-4 py-2">{item.product?.name}</td><td className="px-4 py-2 text-right">{item.quantity}</td><td className="px-4 py-2 text-right">{item.price} MAD</td><td className="px-4 py-2 text-right font-medium">{item.quantity * item.price} MAD</td></tr>
                ))}
                <tr className="bg-slate-50 font-bold"><td colSpan="3" className="px-4 py-2 text-right">Total</td><td className="px-4 py-2 text-right">{detailedInvoice.total_amount} MAD</td></tr>
              </tbody>
            </table>
          </div>

          {/* Paiements */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Historique des paiements</h3>
            {detailedInvoice.payments?.length > 0 ? (
              <table className="w-full border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-50"><tr><th className="px-4 py-2 text-left">Date</th><th className="px-4 py-2 text-right">Montant</th><th className="px-4 py-2 text-left">Mode</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {detailedInvoice.payments.map(p => <tr key={p.id}><td className="px-4 py-2">{p.payment_date}</td><td className="px-4 py-2 text-right font-medium">{p.amount} MAD</td><td className="px-4 py-2">{p.payment_method === 'cash' ? 'Espèces' : p.payment_method === 'bank' ? 'Virement' : 'Carte'}</td></tr>)}
                </tbody>
              </table>
            ) : <p className="text-slate-500 text-sm">Aucun paiement enregistré</p>}
          </div>

          {detailedInvoice.status !== 'paid' && remaining > 0 && (
            <div className="flex justify-end">
              <button onClick={() => setShowPayment(true)} className="bg-green-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg hover:bg-green-700 transition">
                <CreditCard size={18} /> Enregistrer un paiement
              </button>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-4 flex justify-end">
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50">Fermer</button>
        </div>
      </div>

      {showPayment && <PaymentForm invoice={detailedInvoice} onClose={() => setShowPayment(false)} onSuccess={() => { setShowPayment(false); onRefresh(); onClose(); }} />}

      <style>{'@keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } } .animate-slideUp { animation: slideUp 0.4s ease-out; }'}</style>
    </div>
  );
}