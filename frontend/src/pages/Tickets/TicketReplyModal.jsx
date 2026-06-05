// src/pages/Tickets/TicketReplyModal.jsx
import { useState } from "react";
import api from "../../services/api";
import { Send, X, Mail, CheckCircle, AlertCircle } from "lucide-react";

export default function TicketReplyModal({ ticket, onClose, onSuccess }) {
  const [solution, setSolution] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSendSolution = async () => {
    if (!solution.trim()) {
      setError("Veuillez écrire une solution avant d'envoyer");
      return;
    }

    setSending(true);
    setError("");
    
    try {
      await api.post(`/tickets/${ticket.id}/send-solution`, { solution });
      onSuccess();
    } catch (err) {
      setError("Erreur lors de l'envoi de la solution");
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Envoyer la solution</h2>
                <p className="text-emerald-100 text-sm">
                  Ticket #{ticket.ticket_number} - {ticket.client?.name}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/20 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Information */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Sujet:</strong> {ticket.subject}
            </p>
            <p className="text-sm text-blue-800 mt-1">
              <strong>Client:</strong> {ticket.client?.email}
            </p>
            <p className="text-xs text-blue-600 mt-2">
              📧 Un email sera envoyé automatiquement au client avec votre solution.
            </p>
          </div>

          {/* Solution textarea */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Solution / Réponse au client <span className="text-red-500">*</span>
            </label>
            <textarea
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              rows={8}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 outline-none resize-none"
              placeholder="Décrivez la solution apportée au client..."
              autoFocus
            />
            <p className="text-xs text-gray-400 mt-2">
              {solution.length} caractères
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 rounded-xl p-3 flex items-center gap-2 text-red-700">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition"
            >
              Annuler
            </button>
            <button
              onClick={handleSendSolution}
              disabled={sending || !solution.trim()}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              {sending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Envoyer la solution par email
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}