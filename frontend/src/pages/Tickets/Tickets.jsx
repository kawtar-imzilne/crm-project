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
import PermissionGuard from "../../components/PermissionGuard";
import { useAuth } from "../../hooks/useAuth";
import { useSettings } from "../../context/SettingsContext";

const statusConfig = {
  open: { bg: "bg-amber-50 dark:bg-amber-900/40", text: "text-amber-700 dark:text-amber-300", ring: "ring-amber-200", dot: "bg-amber-500" },
  in_progress: { bg: "bg-blue-50 dark:bg-blue-900/40", text: "text-blue-700 dark:text-blue-300", ring: "ring-blue-200", dot: "bg-blue-500" },
  waiting_customer: { bg: "bg-purple-50 dark:bg-purple-900/40", text: "text-purple-700 dark:text-purple-300", ring: "ring-purple-200", dot: "bg-purple-500" },
  resolved: { bg: "bg-emerald-50 dark:bg-emerald-900/40", text: "text-emerald-700 dark:text-emerald-300", ring: "ring-emerald-200", dot: "bg-emerald-500" },
  closed: { bg: "bg-gray-50 dark:bg-gray-800/40", text: "text-gray-600 dark:text-gray-400", ring: "ring-gray-200", dot: "bg-gray-400" }
};

const priorityConfig = {
  low: { bg: "bg-slate-50 dark:bg-slate-800/40", text: "text-slate-600 dark:text-slate-400", ring: "ring-slate-200", dot: "bg-slate-400" },
  medium: { bg: "bg-amber-50 dark:bg-amber-900/40", text: "text-amber-700 dark:text-amber-300", ring: "ring-amber-200", dot: "bg-amber-500" },
  high: { bg: "bg-orange-50 dark:bg-orange-900/40", text: "text-orange-700 dark:text-orange-300", ring: "ring-orange-200", dot: "bg-orange-500" },
  urgent: { bg: "bg-red-50 dark:bg-red-900/40", text: "text-red-700 dark:text-red-300", ring: "ring-red-200", dot: "bg-red-500" }
};

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ status: "", priority: "", category_id: "", source: "" });
  const [quickFilter, setQuickFilter] = useState("");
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
  const [categories, setCategories] = useState([]);
  const { user } = useAuth();
  const { t, formatDate } = useSettings();

  const isAdmin = user?.role === 'admin' || user?.role === 'sales';
  

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/tickets", {
        params: {
          quick_filter: quickFilter || undefined,
          status: filters.status || undefined,
          priority: filters.priority || undefined,
          category_id: filters.category_id || undefined,
          source: filters.source || undefined,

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
  }, [filters, quickFilter, searchText, page, isAdmin]);

  useEffect(() => {
    api.get('/ticket-categories').then((res) => {
      setCategories(res.data.data || res.data || []);
    }).catch(() => {});


  }, []);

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
      alert(t('tickets.no_delete_permission'));
      return;
    }
    if (!window.confirm(t('tickets.delete_confirm'))) return;
    try {
      await api.delete(`/tickets/${id}`);
      fetchTickets();
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  const resetFilters = () => {
    setFilters({ status: "", priority: "", category_id: "", source: "" });
    setQuickFilter("");
    setSearchText("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none transition-colors duration-300">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">

          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                  <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent dark:from-slate-100 dark:to-slate-300">
                    {t('tickets.title')}
                  </h1>
                  <p className="text-slate-500 dark:text-slate-400 mt-1">
                    {isAdmin ? t('tickets.admin_desc') : t('tickets.user_desc')}
                  </p>
              </div>
              <button
                onClick={handleCreateTicket}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                  {t('tickets.new_ticket')}
              </button>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border dark:border-slate-700/50 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('tickets.all_tickets')}</p>
                    <p className="text-3xl font-bold text-slate-800 dark:text-slate-200 mt-1">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                    <Ticket className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border dark:border-slate-700/50 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('tickets.open')}</p>
                    <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{stats.open}</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border dark:border-slate-700/50 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('tickets.in_progress')}</p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">{stats.in_progress}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800/40 rounded-2xl p-5 border dark:border-slate-700/50 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('tickets.resolved')}</p>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{stats.resolved}</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Filtres */}
          <div className="bg-white dark:bg-slate-800/40 rounded-2xl border dark:border-slate-700/50 shadow-sm mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder={t('tickets.search')}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none dark:bg-slate-800 dark:text-slate-200 dark:placeholder-slate-500 dark:border-slate-700/50"
                  />
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border text-sm outline-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50"
                  >
                      <option value="">{t('tickets.all_statuses')}</option>
                      <option value="open">{t('status.open')}</option>
                      <option value="in_progress">{t('status.in_progress')}</option>
                      <option value="waiting_customer">{t('status.waiting_customer')}</option>
                      <option value="resolved">{t('status.resolved')}</option>
                      <option value="closed">{t('status.closed')}</option>
                  </select>

                  <select
                    value={filters.priority}
                    onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border text-sm outline-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50"
                  >
                      <option value="">{t('tickets.all_priorities')}</option>
                      <option value="low">{t('priority.low')}</option>
                      <option value="medium">{t('priority.medium')}</option>
                      <option value="high">{t('priority.high')}</option>
                      <option value="urgent">{t('priority.urgent')}</option>
                    </select>

                  <select
                    value={filters.category_id}
                    onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border text-sm outline-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50"
                  >
                      <option value="">{t('tickets.all_categories')}</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>

                  <select
                    value={filters.source}
                    onChange={(e) => setFilters({ ...filters, source: e.target.value })}
                    className="px-3 py-2.5 rounded-xl border text-sm outline-none dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50"
                  >
                      <option value="">{t('tickets.all_sources')}</option>
                      <option value="website">{t('source.website')}</option>
                      <option value="api">{t('source.api')}</option>
                      <option value="email">{t('source.email')}</option>
                      <option value="phone">{t('source.phone')}</option>
                      <option value="chat">{t('source.chat')}</option>
                      <option value="manual">{t('source.manual')}</option>
                  </select>

                  {(filters.status || filters.priority || filters.category_id || filters.source || quickFilter || searchText) && (
                    <button onClick={resetFilters} className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm dark:bg-slate-700/50 dark:hover:bg-slate-600/50 dark:text-slate-300">
                      <X className="w-3.5 h-3.5 inline mr-1" />
                      {t('common.reset')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {[
              { key: '', label: t('tickets.all_tickets') },
              ...(isAdmin
                ? [{ key: 'assigned_to_users', label: t('tickets.filter_assigned_to_users') }]
                : [
                    { key: 'my_tickets', label: t('tickets.filter_mine') },
                    { key: 'assigned_to_me', label: t('tickets.filter_assigned') },
                  ]),
              { key: 'open_tickets', label: t('tickets.filter_open') },
              { key: 'in_progress_tickets', label: t('tickets.filter_in_progress') },
              { key: 'closed_tickets', label: t('tickets.filter_closed') },
            ].map((item) => (
              <button
                key={item.key || 'all'}
                onClick={() => { setQuickFilter(item.key); setPage(1); }}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition ${quickFilter === item.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:border-blue-500'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Liste des tickets */}
          <div className="bg-white dark:bg-slate-800/40 rounded-2xl border dark:border-slate-700/50 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b dark:border-slate-700/50">
                  <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('tickets.ticket_column')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('common.client')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('tickets.subject_column')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('common.status')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('common.priority')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('common.category')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('common.source')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('tickets.created_by_column')}</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('common.date')}</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-slate-700/50">
                  {loading ? (
                    <tr><td colSpan="10" className="px-6 py-12 text-center dark:text-slate-400">{t('common.loading')}</td></tr>
                  ) : tickets.length === 0 ? (
                    <tr><td colSpan="10" className="px-6 py-12 text-center dark:text-slate-400">{t('tickets.no_tickets')}</td></tr>
                  ) : (
                    tickets.map((ticket) => {
                      const statusStyle = statusConfig[ticket.status] || statusConfig.open;
                      const priorityStyle = priorityConfig[ticket.priority] || priorityConfig.medium;
                      return (
                        <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 cursor-pointer" onClick={() => handleView(ticket)}>
                          <td className="px-6 py-4">
                            <span className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200">{ticket.ticket_number}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <Building2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                              <span className="text-sm dark:text-slate-300">{ticket.client?.name || '-'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{ticket.subject}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                              {t('status.' + ticket.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${priorityStyle.bg} ${priorityStyle.text}`}>
                              {t('priority.' + ticket.priority)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{ticket.category_label || ticket.category || '-'}</td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{ticket.source_label || ticket.source || '-'}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                              <span className="text-sm text-slate-600 dark:text-slate-300">{ticket.creator?.name || '-'}</span>
                                {ticket.created_by_type === 'client' && (
                                  <span className="text-xs text-slate-400 dark:text-slate-500">({t('common.client')})</span>
                                )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{formatDate(ticket.created_at)}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                                <button
                                  onClick={() => handleReply(ticket)}
                                  className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors"
                                  title={t('tickets.reply')}
                                >
                                  <Send className="w-4 h-4" />
                                </button>
                              )}
                              <PermissionGuard action="edit"><button onClick={() => handleEdit(ticket)} className="p-2 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30">
                                <Edit2 className="w-4 h-4" />
                              </button></PermissionGuard>
                              <PermissionGuard action="delete"><button onClick={() => handleDelete(ticket.id)} className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30">
                                <Trash2 className="w-4 h-4" />
                              </button></PermissionGuard>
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
              <div className="px-6 py-4 border-t dark:border-slate-700/50 flex items-center justify-between bg-slate-50/30 dark:bg-slate-800/30">
                <div className="text-sm text-slate-500 dark:text-slate-400">{t('common.page')} {page} {t('common.of')} {meta.last_page}</div>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page <= 1} className="px-3 py-1.5 rounded-lg border dark:border-slate-700 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300">{t('common.previous')}</button>
                  <button onClick={() => setPage(p => Math.min(meta.last_page, p+1))} disabled={page >= meta.last_page} className="px-3 py-1.5 rounded-lg border dark:border-slate-700 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300">{t('common.next')}</button>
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
