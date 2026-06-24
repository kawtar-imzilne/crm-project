import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import LeadDetail from "./LeadDetail";
import LeadForm from "./LeadForm";
import api from "../services/api";
import {
  deleteLead,
  getLeads,
} from "../services/leadService";
import PermissionGuard, { can } from "../components/PermissionGuard";
import { 
  Plus, Search, Filter, X, Eye, Edit2, Trash2, 
  ChevronLeft, ChevronRight, TrendingUp, Users, 
  Calendar, Download, RefreshCw, MoreHorizontal,
  Star, StarOff, Clock,
  BarChart3, FolderKanban, Phone, Mail, MapPin,
  UserCheck, Flag, Tag, ArrowUpRight, AlertTriangle, CheckCircle, XCircle,
  Upload, FileSpreadsheet, FileDown, FileUp
} from "lucide-react";

const initialFilters = {
  status: "",
  city: "",
  priority: "",
};

const statusConfig = (t) => ({
  new: { label: t('status.new'), bg: "bg-blue-50 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-300", ring: "ring-blue-200 dark:ring-blue-800", dot: "bg-blue-500", icon: "🔵" },
  contacted: { label: t('status.contacted'), bg: "bg-cyan-50 dark:bg-cyan-900/30", text: "text-cyan-700 dark:text-cyan-300", ring: "ring-cyan-200 dark:ring-cyan-800", dot: "bg-cyan-500", icon: "📞" },
  negotiation: { label: t('status.negotiation'), bg: "bg-purple-50 dark:bg-purple-900/30", text: "text-purple-700 dark:text-purple-300", ring: "ring-purple-200 dark:ring-purple-800", dot: "bg-purple-500", icon: "🤝" },
  converted: { label: t('status.converted'), bg: "bg-emerald-50 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-300", ring: "ring-emerald-200 dark:ring-emerald-800", dot: "bg-emerald-500", icon: "✅" },
  lost: { label: t('status.lost'), bg: "bg-rose-50 dark:bg-rose-900/30", text: "text-rose-700 dark:text-rose-300", ring: "ring-rose-200 dark:ring-rose-800", dot: "bg-rose-500", icon: "❌" }
});

const priorityConfig = (t) => ({
  low: { label: t('priority.low'), bg: "bg-slate-50 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-300", ring: "ring-slate-200 dark:ring-slate-700", dot: "bg-slate-400", icon: "🟢" },
  medium: { label: t('priority.medium'), bg: "bg-amber-50 dark:bg-amber-900/30", text: "text-amber-700 dark:text-amber-300", ring: "ring-amber-200 dark:ring-amber-800", dot: "bg-amber-500", icon: "🟡" },
  high: { label: t('priority.high'), bg: "bg-red-50 dark:bg-red-900/30", text: "text-red-700 dark:text-red-300", ring: "ring-red-200 dark:ring-red-800", dot: "bg-red-500", icon: "🔴" }
});

export default function Leads() {
  const navigate = useNavigate();
  const { t } = useSettings();
  const [leads, setLeads] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [importErrors, setImportErrors] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 5000);
  };

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getLeads({
        status: filters.status || undefined,
        city: filters.city || undefined,
        priority: filters.priority || undefined,
        page,
      });
      
      const payload = response.data || {};
      const leadsData = Array.isArray(payload.data) ? payload.data : (Array.isArray(payload) ? payload : []);
      // Laravel paginate returns meta at root level
      const metaData = {
        current_page: payload.current_page,
        last_page: payload.last_page,
        per_page: payload.per_page,
        total: payload.total,
        from: payload.from,
        to: payload.to,
      };
      
      setLeads(leadsData);
      setMeta(metaData);
      
    } catch (error) {
      console.error("Erreur lors de la récupération des leads :", error);
      setLeads([]);
      setMeta({});
      showToast(t('leads.import_error'), "error");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filteredLeads = leads.filter((lead) => {
    const term = searchText.trim().toLowerCase();
    if (!term) return true;
    return (
      lead.name?.toLowerCase().includes(term) ||
      lead.city?.toLowerCase().includes(term) ||
      lead.contact_name?.toLowerCase().includes(term) ||
      lead.contact_email?.toLowerCase().includes(term) ||
      lead.contact_phone?.includes(term)
    );
  });

  const openAddForm = () => {
    setEditingLead(null);
    setShowForm(true);
  };

  const handleEdit = (lead) => {
    setEditingLead(lead);
    setShowForm(true);
  };

  const handleView = (lead) => {
    navigate(`/leads/${lead.id}`);
  };

  const handleSave = async (lead) => {
    if (!lead) return;
    setSaving(true);
    try {
      if (lead.id) {
        await api.put(`/leads/${lead.id}`, lead);
        window.dispatchEvent(new CustomEvent('leadUpdated', { detail: lead }));
        showToast(t('leads.modified'), "success");
      } else {
        await api.post("/leads", lead);
        window.dispatchEvent(new CustomEvent('leadCreated', { detail: lead }));
        showToast(t('leads.created'), "success");
      }
      await fetchLeads();
      setShowForm(false);
    } catch (err) {
      console.error("Erreur lors de la sauvegarde:", err.response?.data);
      showToast(t('leads.save_error'), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('leads.delete_confirm'))) return;
    try {
      await deleteLead(id);
      await fetchLeads();
      showToast(t('leads.deleted'), "success");
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      showToast(t('common.error'), "error");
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

  const getStatusStyle = (status) => statusConfig(t)[status] || { bg: "bg-gray-50 dark:bg-gray-800", text: "text-gray-600 dark:text-gray-400", ring: "ring-gray-200 dark:ring-gray-700", dot: "bg-gray-400" };
  const getPriorityStyle = (priority) => priorityConfig(t)[priority] || { bg: "bg-gray-50 dark:bg-gray-800", text: "text-gray-600 dark:text-gray-400", ring: "ring-gray-200 dark:ring-gray-700", dot: "bg-gray-400" };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const validTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv', 'application/vnd.ms-excel'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|csv)$/i)) {
      showToast(t('leads.file_type_error'), 'error');
      e.target.value = null;
      return;
    }
    
    setImporting(true);
    const formData = new FormData();
    formData.append("file", file);
    
    try {
      const response = await api.post("/leads/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });
      
      if (response.data.errors && response.data.errors.length > 0) {
        setImportErrors(response.data.errors);
        showToast(`${t('leads.import_complete')} ${response.data.errors.length} ${t('leads.import_errors')}`, 'warning');
        console.error('Erreurs d\'import:', response.data.errors);
      } else {
        showToast(`${t('leads.import_success')} ${response.data.imported_count || ''}`, 'success');
      }

      await fetchLeads();
    } catch (error) {
      console.error('Erreur import:', error);
      showToast(error.response?.data?.message || t('leads.import_error'), 'error');
    } finally {
      setImporting(false);
      e.target.value = null;
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await api.get("/leads/template", { responseType: 'blob', timeout: 30000 });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'lead_template.xlsx');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showToast(t('leads.template_downloaded'), 'success');
    } catch (error) {
      showToast(t('leads.template_error'), 'error');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        status: filters.status || '',
        city: filters.city || '',
        priority: filters.priority || '',
        search: searchText || '',
      });
      
      const response = await api.get(`/leads/export?${params}`, {
        responseType: 'blob',
        timeout: 60000,
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leads_export_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      showToast(t('leads.export_success'), 'success');
    } catch (error) {
      console.error('Erreur export:', error);
      showToast(t('leads.export_error'), 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-950 dark:to-slate-900">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          
          {/* Header avec statistiques */}
          <div className="mb-8 animate-fade-in">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div className="group">
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 dark:from-slate-100 dark:via-slate-200 dark:to-slate-300 bg-clip-text text-transparent group-hover:bg-gradient-to-l transition-all duration-500">
                   {t('leads.title')}
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                  {t('leads.description')}
                </p>
              </div>
              
              {/* Actions Bar avec icônes améliorées */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => fetchLeads()}
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700/50 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700/30 hover:border-gray-300 dark:hover:border-slate-600 transition-all duration-200 group"
                  title={t('leads.refresh')}
                >
                  <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-300" />
                </button>
                
                {/* Bouton Export amélioré */}
                <PermissionGuard action="export">
                  <button
                    onClick={handleExport}
                    disabled={exporting}
                    className="group relative px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-medium flex items-center gap-2 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    title={t('leads.export_title')}
                  >
                    {exporting ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <FileDown className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        <span>{t('leads.export')}</span>
                      </>
                    )}
                  </button>
                </PermissionGuard>

                {/* Bouton Template amélioré */}
                <PermissionGuard action="export">
                  <button
                    onClick={handleDownloadTemplate}
                    className="group relative px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium flex items-center gap-2 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
                    title={t('leads.template_title')}
                  >
                    <FileSpreadsheet className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                    <span>{t('leads.template')}</span>
                  </button>
                </PermissionGuard>

                {/* Bouton Import amélioré */}
                <PermissionGuard action="import">
                <label className="relative cursor-pointer group">
                  <input
                    type="file"
                    accept=".xlsx,.csv"
                    onChange={handleImport}
                    disabled={importing}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className={`px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 ${importing ? 'opacity-50' : 'group-hover:scale-105'}`}>
                    {importing ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Upload className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                        <span>{t('leads.import')}</span>
                      </>
                    )}
                  </div>
                </label>
                </PermissionGuard>
                
                {/* Bouton Nouveau lead amélioré */}
                <PermissionGuard action="create">
                  <button
                    onClick={openAddForm}
                    className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2 overflow-hidden"
                  >
                    <span className="absolute inset-0 w-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 group-hover:w-full transition-all duration-700 ease-out"></span>
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300 relative z-10" />
                    <span className="relative z-10">{t('leads.new_lead')}</span>
                  </button>
                </PermissionGuard>
              </div>
            </div>
          </div>

          {/* Barre de recherche et filtres */}
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-slate-700/30 shadow-lg mb-6 dark:shadow-xl transition-all duration-300 hover:shadow-xl">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 group-focus-within:text-blue-500 transition-colors duration-200" />
                  <input
                    type="text"
                    placeholder={t('leads.search')}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="relative group">
                    <select
                      value={filters.status}
                      onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none transition-all duration-200 hover:border-blue-300"
                    >
                      <option value="">{t('leads.all_statuses')}</option>
                      <option value="new">{t('leads.new_status')}</option>
                      <option value="contacted">{t('leads.contacted_status')}</option>
                      <option value="negotiation">{t('leads.negotiation_status')}</option>
                      <option value="converted">{t('leads.converted_status')}</option>
                      <option value="lost">{t('leads.lost_status')}</option>
                    </select>
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 dark:text-slate-500 pointer-events-none group-hover:text-blue-500 transition-colors duration-200" />
                  </div>
                  
                  <div className="relative">
                    <select
                      value={filters.priority}
                      onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                    >
                      <option value="">{t('leads.all_priorities')}</option>
                      <option value="low">{t('leads.low_priority')}</option>
                      <option value="medium">{t('leads.medium_priority')}</option>
                      <option value="high">{t('leads.high_priority')}</option>
                    </select>
                  </div>
                  
                  <div className="relative">
                    <select
                      value={filters.city}
                      onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                     >
                       <option value="">{t('leads.all_cities')}</option>
                       <option value="Casablanca">{t('leads.city_casablanca')}</option>
                       <option value="Rabat">{t('leads.city_rabat')}</option>
                       <option value="Marrakech">{t('leads.city_marrakech')}</option>
                       <option value="Fès">{t('leads.city_fes')}</option>
                       <option value="Tanger">{t('leads.city_tanger')}</option>
                       <option value="Agadir">{t('leads.city_agadir')}</option>
                     </select>
                  </div>
                  
                  {(filters.status || filters.city || filters.priority || searchText) && (
                    <button
                      onClick={resetFilters}
                      className="px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-medium transition-all duration-200 flex items-center gap-1.5 animate-fade-in"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t('leads.reset')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tableau des leads */}
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-gray-100 dark:border-slate-700/30 shadow-lg overflow-hidden dark:shadow-xl transition-all duration-300">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gradient-to-r from-gray-50/50 to-gray-100/30 dark:from-slate-800/50 dark:to-slate-800/30">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <FolderKanban className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-sm font-medium text-gray-600 dark:text-slate-400">
                  {filteredLeads.length} lead{filteredLeads.length > 1 ? 's' : ''} {t('leads.found')}{filteredLeads.length > 1 ? `(${t('leads.found_plural')})` : ''}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100/50 dark:from-slate-800/80 dark:to-slate-800/40 border-b border-gray-100 dark:border-slate-700/30">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('leads.lead_column')}</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('leads.contact_column')}</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('leads.location_column')}</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('leads.assigned_column')}</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('leads.status_column')}</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('leads.priority_column')}</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('leads.actions_column')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/30">
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-10 h-10">
                            <div className="w-10 h-10 border-3 border-gray-200 dark:border-slate-700/50 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-slate-400">{t('leads.loading')}</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-700/50 flex items-center justify-center">
                            <Users className="w-8 h-8 text-gray-400 dark:text-slate-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{t('leads.no_leads')}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{t('leads.no_leads_hint')}</p>
                          </div>
                          <PermissionGuard action="create">
                            <button onClick={openAddForm} className="mt-2 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors">
                              {t('leads.create_lead')}
                            </button>
                          </PermissionGuard>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((lead) => {
                      const statusStyle = getStatusStyle(lead.status);
                      const priorityStyle = getPriorityStyle(lead.priority);
                      return (
                        <tr 
                          key={lead.id} 
                          className="group hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-transparent dark:hover:from-blue-900/20 dark:hover:to-transparent transition-all duration-300 cursor-pointer" 
                          onClick={() => handleView(lead)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <span className="text-sm font-bold text-blue-700 dark:text-blue-300">
                                  {lead.name?.charAt(0).toUpperCase() || '?'}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">{lead.name}</p>
                                <p className="text-xs text-gray-400 dark:text-slate-500">ID: #{lead.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <p className="text-sm text-gray-600 dark:text-slate-400 flex items-center gap-1.5">
                                <UserCheck className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                                {lead.contact_name || "-"}
                              </p>
                              <p className="text-xs text-gray-400 dark:text-slate-500 flex items-center gap-1.5">
                                <Mail className="w-3 h-3" />
                                {lead.contact_email || "-"}
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                              <span className="text-sm text-gray-600 dark:text-slate-400">{lead.city || "-"}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2.5">
                              {lead.assigned_to ? (
                                <>
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 flex items-center justify-center overflow-hidden flex-shrink-0 ring-2 ring-gray-200 dark:ring-slate-700/50 group-hover:ring-blue-300 transition-all duration-200">
                                    {lead.assigned_to.avatar_path ? (
                                      <img 
                                        src={`http://localhost:8000/storage/${lead.assigned_to.avatar_path}`} 
                                        alt={lead.assigned_to.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                                        {lead.assigned_to.name?.charAt(0)?.toUpperCase() || '?'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-700 dark:text-slate-300 truncate">
                                      {lead.assigned_to.name || `${lead.assigned_to.prenom} ${lead.assigned_to.nom}`.trim() || "-"}
                                    </p>
                                    <p className="text-xs text-gray-400 dark:text-slate-500 truncate">{lead.assigned_to.role || t('nav.user')}</p>
                                  </div>
                                </>
                              ) : (
                                <span className="text-sm text-gray-400 dark:text-slate-500 italic">{t('leads.not_assigned')}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105 ${statusStyle.bg} ${statusStyle.text} ring-1 ${statusStyle.ring}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                              {statusConfig(t)[lead.status]?.label || lead.status || '-'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105 ${priorityStyle.bg} ${priorityStyle.text} ring-1 ${priorityStyle.ring}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`}></span>
                              {priorityConfig(t)[lead.priority]?.label || lead.priority || '-'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={(e) => { e.stopPropagation(); handleView(lead); }}
                                className="action-btn p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all duration-200"
                                title={t('leads.view_details')}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <PermissionGuard action="edit">
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleEdit(lead); }}
                                  className="action-btn p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-all duration-200"
                                  title={t('leads.edit')}
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              </PermissionGuard>
                              <PermissionGuard action="delete">
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleDelete(lead.id); }}
                                  className="action-btn p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all duration-200"
                                  title={t('leads.delete')}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </PermissionGuard>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {meta.last_page > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gradient-to-r from-gray-50/50 to-gray-100/30 dark:from-slate-800/50 dark:to-slate-800/30">
                <div className="text-sm text-gray-500 dark:text-slate-400">
                  {t('leads.page')} {page} {t('leads.of')} {meta.last_page}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => changePage(page - 1)}
                    disabled={page <= 1}
                    className={`pagination-btn p-2 rounded-lg transition-all duration-200 flex items-center gap-1 text-sm font-medium
                      ${page <= 1 ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700/30 hover:shadow-sm'}`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {t('leads.previous')}
                  </button>
                  <button
                    onClick={() => changePage(page + 1)}
                    disabled={page >= meta.last_page}
                    className={`pagination-btn p-2 rounded-lg transition-all duration-200 flex items-center gap-1 text-sm font-medium
                      ${page >= meta.last_page ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700/30 hover:shadow-sm'}`}
                  >
                    {t('leads.next')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-up ${
          toast.type === 'error' ? 'bg-red-50 dark:bg-red-900/80 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800' :
          toast.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/80 text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-800' :
          'bg-green-50 dark:bg-green-900/80 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800'
        }`}>
          {toast.type === 'error' && <XCircle className="w-5 h-5" />}
          {toast.type === 'warning' && <AlertTriangle className="w-5 h-5" />}
          {toast.type === 'success' && <CheckCircle className="w-5 h-5" />}
          <span className="text-sm font-medium">{toast.message}</span>
          <button onClick={() => setToast({ show: false, message: '', type: '' })} className="ml-4">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modal LeadForm */}
      {showForm && (
        <LeadForm
          lead={editingLead}
          onCancel={() => setShowForm(false)}
          onSubmit={handleSave}
          loading={saving}
        />
      )}

      {/* Modal erreurs d'import */}
      {importErrors && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={() => setImportErrors(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[80vh] overflow-hidden animate-scale-up" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                  <AlertTriangle className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{t('leads.import_errors_title')} ({importErrors.length})</h3>
              </div>
              <button onClick={() => setImportErrors(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 dark:text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto max-h-[60vh] space-y-2 custom-scrollbar">
              {importErrors.map((err, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800">
                  <XCircle className="w-4 h-4 text-red-500 dark:text-red-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-red-700 dark:text-red-300">{err}</span>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
              <button
                onClick={() => setImportErrors(null)}
                className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all duration-300"
              >
                {t('leads.got_it')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}