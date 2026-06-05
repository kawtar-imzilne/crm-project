// src/pages/Tickets/Tickets.jsx
import { useEffect, useState, useCallback } from "react";
import TicketForm from "./TicketForm";
import TicketDetail from "./TicketDetails";
import TicketReplyModal from "./TicketReplyModal";
import api from "../../services/api";
import {
  Plus, Search, Filter, X, Eye, Edit2, Trash2,
  ChevronLeft, ChevronRight, Ticket, RefreshCw,
  CheckCircle, Clock, AlertCircle, Send,
  User, Building2, Calendar, MessageCircle, Flag, UserCheck
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const statusConfig = {
  open: { label: "Ouvert", bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200", dot: "bg-amber-500" },
  in_progress: { label: "En cours", bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-200", dot: "bg-blue-500" },
  resolved: { label: "Résolu", bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500" },
  closed: { label: "Fermé", bg: "bg-gray-50", text: "text-gray-600", ring: "ring-gray-200", dot: "bg-gray-400" }
};

const priorityConfig = {
  low: { label: "Basse", bg: "bg-slate-50", text: "text-slate-600", ring: "ring-slate-200", dot: "bg-slate-400" },
  medium: { label: "Moyenne", bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200", dot: "bg-amber-500" },
  high: { label: "Haute", bg: "bg-orange-50", text: "text-orange-700", ring: "ring-orange-200", dot: "bg-orange-500" },
  urgent: { label: "Urgente", bg: "bg-red-50", text: "text-red-700", ring: "ring-red-200", dot: "bg-red-500" }
};

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ status: "", priority: "", category: "" });
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyTicket, setReplyTicket] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});
  const [stats, setStats] = useState({ total: 0, open: 0, in_progress: 0, resolved: 0 });
  const { user } = useAuth();

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/tickets", {
        params: {
          status: filters.status || undefined,
          priority: filters.priority || undefined,
          category: filters.category || undefined,
          search: searchText || undefined,
          page,
        }
      });
      setTickets(response.data.data || []);
      setMeta(response.data.meta || {});
      setStats(response.data.stats || { total: 0, open: 0, in_progress: 0, resolved: 0 });
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  }, [filters, searchText, page]);

  useEffect(() => {
    Promise.resolve().then(fetchTickets);
  }, [fetchTickets]);

  const handleCreateTicket = () => {
    setEditingTicket(null);
    setShowForm(true);
  };

  const handleEdit = (ticket) => {
    setEditingTicket(ticket);
    setShowForm(true);
  };

  const handleView = async (ticket) => {
    try {
      const response = await api.get(`/tickets/${ticket.id}`);
      setSelectedTicket(response.data);
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const handleReply = (ticket) => {
    setReplyTicket(ticket);
    setShowReplyModal(true);
  };

  const handleDelete = async (id) => {
    if (!isAdmin) {
      alert("Seul un administrateur peut supprimer un ticket");
      return;
    }
    if (!window.confirm("Voulez-vous vraiment supprimer ce ticket ?")) return;
    try {
      await api.delete(`/tickets/${id}`);
      fetchTickets();
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const resetFilters = () => {
    setFilters({ status: "", priority: "", category: "" });
    setSearchText("");
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">

          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Tickets Support
                </h1>
                <p className="text-slate-500 mt-1">
                  {isAdmin ? "Gestion complète des tickets" : "Mes tickets assignés"}
                </p>
              </div>
              <button
                onClick={handleCreateTicket}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Nouveau ticket
              </button>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Tous les tickets</p>
                    <p className="text-3xl font-bold text-slate-800 mt-1">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Ticket className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Ouverts</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{stats.open}</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">En cours</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{stats.in_progress}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Résolus</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.resolved}</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filtres */}
          <div className="bg-white rounded-2xl border shadow-sm mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un ticket..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none"
                  />
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border text-sm outline-none"
                  >
                    <option value="">Tous statuts</option>
                    <option value="open">Ouvert</option>
                    <option value="in_progress">En cours</option>
                    <option value="resolved">Résolu</option>
                  </select>

                  <select
                    value={filters.priority}
                    onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border text-sm outline-none"
                  >
                    <option value="">Toutes priorités</option>
                    <option value="low">Basse</option>
                    <option value="medium">Moyenne</option>
                    <option value="high">Haute</option>
                    <option value="urgent">Urgente</option>
                  </select>

                  {(filters.status || filters.priority || searchText) && (
                    <button onClick={resetFilters} className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm">
                      <X className="w-3.5 h-3.5 inline mr-1" />
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Liste des tickets */}
          <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Ticket</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Sujet</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Statut</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Priorité</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Créé par</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {loading ? (
                    <tr><td colSpan="8" className="px-6 py-12 text-center">Chargement...</td></tr>
                  ) : tickets.length === 0 ? (
                    <tr><td colSpan="8" className="px-6 py-12 text-center">Aucun ticket trouvé</td></tr>
                  ) : (
                    tickets.map((ticket) => {
                      const statusStyle = statusConfig[ticket.status] || statusConfig.open;
                      const priorityStyle = priorityConfig[ticket.priority] || priorityConfig.medium;
                      return (
                        <tr key={ticket.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => handleView(ticket)}>
                          <td className="px-6 py-4">
                            <span className="font-mono text-sm font-semibold text-slate-800">{ticket.ticket_number}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-sm">{ticket.client?.name || '-'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-slate-800">{ticket.subject}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                              {statusStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
                              {priorityStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-sm text-slate-600">{ticket.creator?.name || '-'}</span>
                              {ticket.created_by_type === 'client' && (
                                <span className="text-xs text-slate-400">(client)</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">{formatDate(ticket.created_at)}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                                <button
                                  onClick={() => handleReply(ticket)}
                                  className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                                  title="Répondre au client"
                                >
                                  <Send className="w-4 h-4" />
                                </button>
                              )}
                              <button onClick={() => handleEdit(ticket)} className="p-2 rounded-lg text-amber-600 hover:bg-amber-50">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              {isAdmin && (
                                <button onClick={() => handleDelete(ticket.id)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="px-6 py-4 border-t flex items-center justify-between bg-slate-50/30">
                <div className="text-sm text-slate-500">Page {page} sur {meta.last_page}</div>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page <= 1} className="px-3 py-1.5 rounded-lg border disabled:opacity-50">Précédent</button>
                  <button onClick={() => setPage(p => Math.min(meta.last_page, p+1))} disabled={page >= meta.last_page} className="px-3 py-1.5 rounded-lg border disabled:opacity-50">Suivant</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showForm && (
        <TicketForm
          ticket={editingTicket}
          onCancel={() => setShowForm(false)}
          onSuccess={() => { fetchTickets(); setShowForm(false); }}
        />
      )}
      {selectedTicket && (
        <TicketDetail
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onUpdate={fetchTickets}
          onReply={() => {
            setSelectedTicket(null);
            handleReply(selectedTicket);
          }}
        />
      )}
      {showReplyModal && replyTicket && (
        <TicketReplyModal
          ticket={replyTicket}
          onClose={() => setShowReplyModal(false)}
          onSuccess={() => { fetchTickets(); setShowReplyModal(false); }}
        />
      )}
    </div>
  );
}