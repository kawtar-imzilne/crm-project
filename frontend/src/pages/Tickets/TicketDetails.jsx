import { useState } from "react";
import api from "../../services/api";
import {
  Ticket, User, Calendar, Clock, Flag, Tag, Building2,
  X, Send, MessageCircle, CheckCircle, AlertCircle,
  UserCheck, Mail, Phone, MoreHorizontal
} from "lucide-react";

export default function TicketDetail({ ticket, onClose, onUpdate }) {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState(ticket.messages || []);

  const getStatusStyle = (status) => {
    const styles = {
      open: { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200", label: "Ouvert" },
      in_progress: { bg: "bg-blue-100", text: "text-blue-700", border: "border-blue-200", label: "En cours" },
      resolved: { bg: "bg-emerald-100", text: "text-emerald-700", border: "border-emerald-200", label: "Résolu" }
    };
    return styles[status] || styles.open;
  };

  const getPriorityStyle = (priority) => {
    const styles = {
      low: { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200", label: "Basse", icon: "🟢" },
      medium: { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200", label: "Moyenne", icon: "🟡" },
      high: { bg: "bg-red-100", text: "text-red-700", border: "border-red-200", label: "Haute", icon: "🔴" }
    };
    return styles[priority] || styles.medium;
  };

  const getCategoryIcon = (category) => {
    const icons = {
      Technique: "🔧",
      Facturation: "💰",
      Général: "📋",
      Abonnement: "🔄"
    };
    return icons[category] || "📝";
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const response = await api.post(`/tickets/${ticket.id}/messages`, {
        message: newMessage,
        sender_id: 1, // ID de l'utilisateur connecté
        sender_type: 'user'
      });
      setMessages([...messages, response.data]);
      setNewMessage("");
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error("Erreur lors de l'envoi:", error);
    } finally {
      setSending(false);
    }
  };

  const statusStyle = getStatusStyle(ticket.status);
  const priorityStyle = getPriorityStyle(ticket.priority);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">

        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Ticket className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    {ticket.subject}
                  </h2>
                  <p className="text-blue-100 text-sm mt-1">
                    {ticket.ticket_number} • Créé le {formatDate(ticket.created_at)}
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-8">
          {/* Informations du ticket */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Flag className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wide">Statut</span>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                {statusStyle.label}
              </span>
            </div>

            <div className="rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <AlertCircle className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wide">Priorité</span>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
                {priorityStyle.icon} {priorityStyle.label}
              </span>
            </div>

            <div className="rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <Tag className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wide">Catégorie</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-medium bg-purple-50 text-purple-700">
                {getCategoryIcon(ticket.category)} {ticket.category}
              </span>
            </div>

            <div className="rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 text-gray-500 mb-2">
                <User className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wide">Assigné à</span>
              </div>
              <span className="text-sm font-medium text-gray-700">
                {ticket.assigned_to?.name || "Non assigné"}
              </span>
            </div>
          </div>

          {/* Client info */}
          <div className="rounded-xl border border-gray-200 p-5 mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-500" />
              Client
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-700">{ticket.client?.name || "-"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-700">{ticket.client?.email || "-"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-700">{ticket.client?.phone || "-"}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          {ticket.description && (
            <div className="rounded-xl border border-gray-200 p-5 mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Description</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{ticket.description}</p>
            </div>
          )}

          {/* Messages */}
          <div className="rounded-xl border border-gray-200 overflow-hidden mb-6">
            <div className="bg-gray-50 px-5 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-blue-500" />
                Conversation
              </h3>
            </div>

            <div className="p-5 space-y-4 max-h-[400px] overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Aucun message pour le moment</p>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {msg.sender?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold text-gray-800">
                            {msg.sender?.name || 'Utilisateur'}
                          </span>
                          <span className="text-xs text-gray-400">
                            {formatDate(msg.created_at)}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm whitespace-pre-wrap">{msg.message}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Ajouter un message */}
            <div className="border-t border-gray-200 p-4 bg-gray-50">
              <div className="flex gap-3">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition outline-none resize-none text-sm"
                  rows={2}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={sending || !newMessage.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center gap-2 self-end"
                >
                  {sending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Envoyer
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-all"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}