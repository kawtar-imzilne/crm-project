// src/pages/Tickets/TicketDetail.jsx
import { useState } from "react";
import api from "../../services/api";
import {
  Ticket, User, Calendar, Clock, Flag, Tag, Building2,
  X, Send, MessageCircle, CheckCircle, AlertCircle,
  UserCheck, Mail, Phone, Eye, History
} from "lucide-react";

export default function TicketDetail({ ticket, onClose, onUpdate, onReply }) {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState(ticket.messages || []);
  const [status, setStatus] = useState(ticket.status);
  const [priority, setPriority] = useState(ticket.priority);
  const [updating, setUpdating] = useState(false);

  const statusConfig = {
    open: { bg: "bg-amber-100", text: "text-amber-700", label: "Ouvert" },
    in_progress: { bg: "bg-blue-100", text: "text-blue-700", label: "En cours" },
    resolved: { bg: "bg-emerald-100", text: "text-emerald-700", label: "Résolu" },
    closed: { bg: "bg-gray-100", text: "text-gray-600", label: "Fermé" }
  };

  const priorityConfig = {
    low: { bg: "bg-slate-100", text: "text-slate-600", label: "Basse", icon: "🟢" },
    medium: { bg: "bg-amber-100", text: "text-amber-700", label: "Moyenne", icon: "🟡" },
    high: { bg: "bg-orange-100", text: "text-orange-700", label: "Haute", icon: "🟠" },
    urgent: { bg: "bg-red-100", text: "text-red-700", label: "Urgente", icon: "🔴" }
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString('fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    setSending(true);
    try {
      const response = await api.post(`/tickets/${ticket.id}/messages`, { message: newMessage });
      setMessages([...messages, response.data]);
      setNewMessage("");
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  const handleUpdateTicket = async () => {
    setUpdating(true);
    try {
      await api.put(`/tickets/${ticket.id}`, { status, priority });
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const statusStyle = statusConfig[status] || statusConfig.open;
  const priorityStyle = priorityConfig[priority] || priorityConfig.medium;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{ticket.subject}</h2>
                  <div className="flex items-center gap-2 text-blue-100 text-sm mt-1">
                    <span className="font-mono">{ticket.ticket_number}</span>
                    <span>•</span>
                    <span>Créé le {formatDate(ticket.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/20 transition">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Informations */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="rounded-xl border p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Flag className="w-4 h-4" />
                <span className="text-xs uppercase">Statut</span>
              </div>
              <span className={`inline-flex px-3 py-1 rounded-lg text-sm font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                {statusStyle.label}
              </span>
            </div>
            <div className="rounded-xl border p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <AlertCircle className="w-4 h-4" />
                <span className="text-xs uppercase">Priorité</span>
              </div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
                {priorityStyle.icon} {priorityStyle.label}
              </span>
            </div>
            <div className="rounded-xl border p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <User className="w-4 h-4" />
                <span className="text-xs uppercase">Créé par</span>
              </div>
              <span className="text-sm font-medium text-gray-700">
                {ticket.creator?.name} 
                {ticket.created_by_type === 'client' && <span className="text-xs text-gray-500 ml-1">(client)</span>}
                {ticket.created_by_type === 'support' && <span className="text-xs text-gray-500 ml-1">(support)</span>}
              </span>
            </div>
            <div className="rounded-xl border p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <UserCheck className="w-4 h-4" />
                <span className="text-xs uppercase">Assigné à</span>
              </div>
              <span className="text-sm font-medium text-gray-700">
                {ticket.assigned_to?.name || "Non assigné"}
              </span>
            </div>
          </div>

          {/* Client info */}
          {ticket.client && (
            <div className="rounded-xl border p-4 mb-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-500" />
                Client
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-2"><User className="w-4 h-4 text-gray-400"/> {ticket.client.name}</div>
                <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-gray-400"/> {ticket.client.contact_email}</div>
                <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400"/> {ticket.client.contact_phone || '-'}</div>
              </div>
            </div>
          )}

          {/* Solution envoyée */}
          {ticket.solution && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <h3 className="font-semibold text-emerald-800">Solution envoyée</h3>
                <span className="text-xs text-emerald-600 ml-auto">
                  Envoyée par {ticket.resolver?.name} le {formatDate(ticket.email_sent_at)}
                </span>
              </div>
              <p className="text-emerald-700 whitespace-pre-wrap">{ticket.solution}</p>
            </div>
          )}

          {/* Description */}
          {ticket.description && (
            <div className="rounded-xl border p-4 mb-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-2">Description initiale</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{ticket.description}</p>
            </div>
          )}

          {/* Gestion ticket (Admin/Support seulement) */}
          {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
            <div className="rounded-xl border p-4 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800">Gérer le ticket</h3>
                  <p className="text-xs text-gray-500">Mettre à jour le statut ou la priorité</p>
                </div>
                <button onClick={handleUpdateTicket} disabled={updating} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                  {updating ? 'Mise à jour...' : 'Enregistrer les modifications'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 rounded-lg border focus:border-blue-400 outline-none">
                    <option value="open">Ouvert</option>
                    <option value="in_progress">En cours</option>
                    <option value="resolved">Résolu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priorité</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full px-3 py-2 rounded-lg border focus:border-blue-400 outline-none">
                    <option value="low">Basse</option>
                    <option value="medium">Moyenne</option>
                    <option value="high">Haute</option>
                    <option value="urgent">Urgente</option>
                  </select>
                </div>
              </div>
              {ticket.status !== 'resolved' && (
                <div className="mt-4 pt-4 border-t">
                  <button onClick={() => onReply && onReply()} className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-emerald-700 transition">
                    <Send className="w-4 h-4" />
                    Répondre au client (envoyer solution par email)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Historique des messages internes */}
          <div className="rounded-xl border overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b flex items-center gap-2">
              <History className="w-4 h-4 text-gray-500" />
              <h3 className="font-semibold text-gray-800">Historique des actions</h3>
            </div>
            <div className="p-4 space-y-3 max-h-[300px] overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-center text-gray-500 py-4">Aucun historique</p>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center text-white text-xs font-bold">
                      {msg.sender?.name?.charAt(0) || 'S'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-gray-700">{msg.sender?.name || 'Système'}</span>
                        <span className="text-xs text-gray-400">{formatDate(msg.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-600">{msg.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Ajouter note interne */}
            <div className="border-t p-4 bg-gray-50">
              <div className="flex gap-2">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Ajouter une note interne (visible uniquement dans le CRM)..."
                  className="flex-1 px-3 py-2 rounded-lg border focus:border-blue-400 outline-none text-sm resize-none"
                  rows={2}
                />
                <button onClick={handleSendMessage} disabled={sending || !newMessage.trim()} className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 self-end">
                  {sending ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : 'Ajouter'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-3 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50">
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}