import { useCallback, useEffect, useState } from "react";
import TicketForm from "./TicketForm";
import TicketDetails from "./TicketDetails";
import api from "../../services/api";
import {
  Plus, Search, Filter, X, Eye, Edit2, Trash2,
  ChevronLeft, ChevronRight, TrendingUp, Ticket,
  Target, Calendar, Download, RefreshCw,
  CheckCircle, Clock, AlertCircle, BarChart3,
  FolderKanban, Phone, Mail, MapPin, User,
  MessageCircle, Tag, Flag, Building2
} from "lucide-react";

const initialFilters = {
  status: "",
  priority: "",
  category: "",
  assigned_to: "",
};

const statusConfig = {
  open: { label: "Ouvert", bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200", dot: "bg-amber-500", icon: "🟡" },
  in_progress: { label: "En cours", bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-200", dot: "bg-blue-500", icon: "🔄" },
  resolved: { label: "Résolu", bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500", icon: "✅" }
};

const priorityConfig = {
  low: { label: "Basse", bg: "bg-slate-50", text: "text-slate-600", ring: "ring-slate-200", dot: "bg-slate-400", icon: "🟢" },
  medium: { label: "Moyenne", bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200", dot: "bg-amber-500", icon: "🟡" },
  high: { label: "Haute", bg: "bg-red-50", text: "text-red-700", ring: "ring-red-200", dot: "bg-red-500", icon: "🔴" }
};

const categoryConfig = {
  Technique: { label: "Technique", icon: "🔧", bg: "bg-purple-50", text: "text-purple-700" },
  Facturation: { label: "Facturation", icon: "💰", bg: "bg-green-50", text: "text-green-700" },
  Général: { label: "Général", icon: "📋", bg: "bg-blue-50", text: "text-blue-700" },
  Abonnement: { label: "Abonnement", icon: "🔄", bg: "bg-orange-50", text: "text-orange-700" }
};

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});
  const [recentTickets, setRecentTickets] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0
  });

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/tickets", {
        params: {
          status: filters.status || undefined,
          priority: filters.priority || undefined,
          category: filters.category || undefined,
          assigned_to: filters.assigned_to || undefined,
          search: searchText || undefined,
          page,
        }
      });

      setTickets(response.data.data || []);
      setMeta(response.data.meta || {});
      setStats(response.data.stats || {
        total: 0, open: 0, in_progress: 0, resolved: 0
      });
      setRecentTickets(response.data.recent_tickets || []);
    } catch (error) {
      console.error("Erreur lors de la récupération des tickets :", error);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [filters, searchText, page]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const openAddForm = () => {
    setEditingTicket(null);
    setShowForm(true);
  };

  const handleEdit = (ticket) => {
    setEditingTicket(ticket);
    setShowForm(true);
  };

  const handleView = (ticket) => {
    setSelectedTicket(ticket);
  };

  const handleSave = async (ticketData) => {
    setSaving(true);
    try {
      if (ticketData.id) {
        await api.put(`/tickets/${ticketData.id}`, ticketData);
      } else {
        await api.post("/tickets", ticketData);
      }
      await fetchTickets();
      setShowForm(false);
    } catch (err) {
      console.error("Erreur lors de la sauvegarde:", err.response?.data);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce ticket ?")) return;
    try {
      await api.delete(`/tickets/${id}`);
      await fetchTickets();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    setSearchText("");
    setPage(1);
  };

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > (meta.last_page || 1)) return;
    setPage(nextPage);
  };

  const getStatusStyle = (status) => statusConfig[status] || statusConfig.open;
  const getPriorityStyle = (priority) => priorityConfig[priority] || priorityConfig.medium;
  const getCategoryStyle = (category) => categoryConfig[category] || { label: category, icon: "📝", bg: "bg-gray-50", text: "text-gray-600" };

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
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none transition-colors duration-300">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">

          {/* Header avec statistiques */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Tickets Support
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">Gérez et suivez toutes les demandes d'assistance</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => fetchTickets()}
                  className="p-2.5 rounded-xl bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 text-gray-600 hover:bg-gray-50 dark:hover:bg-slate-700/30 hover:border-gray-300 dark:hover:border-slate-600 transition-all duration-200"
                  title="Actualiser"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button className="p-2.5 rounded-xl bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 text-gray-600 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-all duration-200">
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={openAddForm}
                  className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                  Nouveau ticket
                </button>
              </div>
            </div>

            {/* Cartes Statistiques - Comme dans l'image */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Carte Total Tickets */}
              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Tous les tickets</p>
                    <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{stats.total}</p>
                    <p className="text-xs text-slate-500 mt-2">{stats.total > 0 ? `${stats.total} tickets au total` : 'Aucun ticket'}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Ticket className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              {/* Carte Ouverts */}
              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Ouverts</p>
                    <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{stats.open}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {stats.total > 0 ? ((stats.open / stats.total) * 100).toFixed(0) : 0}% du total
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </div>

              {/* Carte En cours */}
              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">En cours</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{stats.in_progress}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {stats.total > 0 ? ((stats.in_progress / stats.total) * 100).toFixed(0) : 0}% du total
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              {/* Carte Résolus */}
              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Résolus</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.resolved}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {stats.total > 0 ? ((stats.resolved / stats.total) * 100).toFixed(0) : 0}% du total
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un ticket (sujet, numéro, client)..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-sm"
                  />
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <div className="relative">
                    <select
                      value={filters.status}
                      onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                    >
                      <option value="">Tous les statuts</option>
                      <option value="open">🟡 Ouvert</option>
                      <option value="in_progress">🔄 En cours</option>
                      <option value="resolved">✅ Résolu</option>
                    </select>
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select
                      value={filters.priority}
                      onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                    >
                      <option value="">Toutes priorités</option>
                      <option value="low">🟢 Basse</option>
                      <option value="medium">🟡 Moyenne</option>
                      <option value="high">🔴 Haute</option>
                    </select>
                  </div>

                  <div className="relative">
                    <select
                      value={filters.category}
                      onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                    >
                     <option value="">Toutes catégories</option>
                      <option value="Technique">🔧 Technique</option>
                      <option value="Facturation">💰 Facturation</option>
                      <option value="Général">📋 Général</option>
                      <option value="Abonnement">🔄 Abonnement</option>
                       <option value="Compte">👤 Compte</option>
                       <option value="Facturation-Erreur paiement">  💳 Erreur paiement</option>
                       <option value="Technique - Performance">  ⚡ Performance</option>
                       <option value="Backup - Sauvegarde">  💾 Problème de sauvegarde</option>
                          <option value="Autre">  ❓Autre</option>
                    </select>
                  </div>

                  {(filters.status || filters.priority || filters.category || searchText) && (
                    <button
                      onClick={resetFilters}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium transition-all duration-200 flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Réinitialiser
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section Tickets Récents */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                <h2 className="text-lg font-semibold text-slate-800">Tickets récents</h2>
              </div>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                Voir tous les tickets →
              </button>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {recentTickets.slice(0, 5).map((ticket) => {
                const statusStyle = getStatusStyle(ticket.status);
                const priorityStyle = getPriorityStyle(ticket.priority);
                const categoryStyle = getCategoryStyle(ticket.category);
                
                return (
                  <div
                    key={ticket.id}
                    onClick={() => handleView(ticket)}
                    className="bg-white rounded-xl border border-slate-100 p-4 hover:shadow-md hover:border-slate-200 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-700">
                            {ticket.ticket_number?.slice(-3) || '??'}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-slate-800">{ticket.subject}</p>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${categoryStyle.bg} ${categoryStyle.text}`}>
                              <span>{categoryStyle.icon}</span>
                              {categoryStyle.label}
                            </span>
                          </div>
                          <p className="text-sm text-slate-500 mt-0.5">
                            #{ticket.ticket_number} • {ticket.client?.name || 'Client'} • Créé le {formatDate(ticket.created_at)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text} ring-1 ${statusStyle.ring}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                          {statusStyle.label}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${priorityStyle.bg} ${priorityStyle.text} ring-1 ${priorityStyle.ring}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`}></span>
                          {priorityStyle.label}
                        </span>
                        {ticket.assigned_to && (
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {ticket.assigned_to?.name || 'Assigné'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {recentTickets.length === 0 && !loading && (
                <div className="bg-white rounded-xl border border-slate-100 p-8 text-center">
                  <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">Aucun ticket récent</p>
                </div>
              )}
            </div>
          </div>

          {/* Tableau des tickets */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">
                  {tickets.length} ticket{tickets.length > 1 ? 's' : ''} trouvé{tickets.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">ID & Sujet</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Catégorie</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Priorité</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigné à</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date de création</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-10 h-10">
                            <div className="w-10 h-10 border-3 border-slate-200 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                          </div>
                          <span className="text-sm text-slate-500">Chargement des tickets...</span>
                        </div>
                      </td>
                    </tr>
                  ) : tickets.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                            <Ticket className="w-8 h-8 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">Aucun ticket trouvé</p>
                            <p className="text-xs text-slate-500 mt-1">Modifiez vos filtres ou créez un nouveau ticket</p>
                          </div>
                          <button onClick={openAddForm} className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors">
                            + Créer un ticket
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    tickets.map((ticket) => {
                      const statusStyle = getStatusStyle(ticket.status);
                      const priorityStyle = getPriorityStyle(ticket.priority);
                      const categoryStyle = getCategoryStyle(ticket.category);
                      return (
                        <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors duration-150 group cursor-pointer" onClick={() => handleView(ticket)}>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{ticket.ticket_number}</p>
                              <p className="text-sm text-slate-600">{ticket.subject}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-sm text-slate-700">{ticket.client?.name || '-'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${categoryStyle.bg} ${categoryStyle.text}`}>
                              <span>{categoryStyle.icon}</span>
                              {categoryStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${priorityStyle.bg} ${priorityStyle.text} ring-1 ${priorityStyle.ring}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`}></span>
                              {priorityStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text} ring-1 ${statusStyle.ring}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                              {statusStyle.label}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-sm text-slate-600">{ticket.assigned_to?.name || 'Non assigné'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span className="text-sm text-slate-600">{formatDate(ticket.created_at)}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={(e) => { e.stopPropagation(); handleView(ticket); }}
                                className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
                                title="Voir détails"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleEdit(ticket); }}
                                className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200"
                                title="Modifier"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDelete(ticket.id); }}
                                className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                                title="Supprimer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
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
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
                <div className="text-sm text-slate-500">
                  Page {page} sur {meta.last_page}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => changePage(page - 1)}
                    disabled={page <= 1}
                    className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-1 text-sm font-medium
                      ${page <= 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'}`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Précédent
                  </button>
                  <button
                    onClick={() => changePage(page + 1)}
                    disabled={page >= meta.last_page}
                    className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-1 text-sm font-medium
                      ${page >= meta.last_page ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-white hover:shadow-sm'}`}
                  >
                    Suivant
                    <ChevronRight className="w-4 h-4" />
                  </button>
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
          onSubmit={handleSave}
          loading={saving}
        />
      )}
      {selectedTicket && (
        <TicketDetail ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onUpdate={fetchTickets} />
      )}
    </div>
  );
}