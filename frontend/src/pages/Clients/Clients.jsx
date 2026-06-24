import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import ClientForm from "./ClientForm";
import api from "../../services/api";
import PermissionGuard from "../../components/PermissionGuard";
import {
  Plus, Search, X, Eye, Edit2, Trash2,
  ChevronLeft, ChevronRight, Users, Building2,
  Download, RefreshCw, FolderKanban, MapPin, Mail, Phone,
  UserCheck, TrendingUp, Globe, Award, Star, Briefcase, 
  ShoppingBag, Home, Car, Utensils, Heart, Zap, StickyNote,
  CheckCircle, AlertCircle, Target, Flag, Upload
} from "lucide-react";

export default function Clients() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [filters, setFilters] = useState({ city: "", category_id: "", status: "", priority: "" });
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});
  const [stats, setStats] = useState({ total: 0, converted: 0, inProgress: 0, highPriority: 0 });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [importErrors, setImportErrors] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 5000);
  };

  // Fonction pour obtenir la couleur et l'icône selon la catégorie
  const getCategoryStyle = (categoryName) => {
    const categories = {
      'Entreprise': { color: 'blue', bg: 'bg-blue-100', text: 'text-blue-700', icon: Briefcase, gradient: 'from-blue-500 to-blue-600', darkBg: 'dark:bg-blue-900/40', darkText: 'dark:text-blue-300', darkRing: 'dark:ring-blue-700/50' },
      'PME': { color: 'cyan', bg: 'bg-cyan-100', text: 'text-cyan-700', icon: Building2, gradient: 'from-cyan-500 to-cyan-600', darkBg: 'dark:bg-cyan-900/40', darkText: 'dark:text-cyan-300', darkRing: 'dark:ring-cyan-700/50' },
      'Startup': { color: 'purple', bg: 'bg-purple-100', text: 'text-purple-700', icon: Zap, gradient: 'from-purple-500 to-purple-600', darkBg: 'dark:bg-purple-900/40', darkText: 'dark:text-purple-300', darkRing: 'dark:ring-purple-700/50' },
      'Grande Entreprise': { color: 'indigo', bg: 'bg-indigo-100', text: 'text-indigo-700', icon: Award, gradient: 'from-indigo-500 to-indigo-600', darkBg: 'dark:bg-indigo-900/40', darkText: 'dark:text-indigo-300', darkRing: 'dark:ring-indigo-700/50' },
      'Commerce': { color: 'green', bg: 'bg-green-100', text: 'text-green-700', icon: ShoppingBag, gradient: 'from-green-500 to-green-600', darkBg: 'dark:bg-green-900/40', darkText: 'dark:text-green-300', darkRing: 'dark:ring-green-700/50' },
      'Immobilier': { color: 'orange', bg: 'bg-orange-100', text: 'text-orange-700', icon: Home, gradient: 'from-orange-500 to-orange-600', darkBg: 'dark:bg-orange-900/40', darkText: 'dark:text-orange-300', darkRing: 'dark:ring-orange-700/50' },
      'Automobile': { color: 'red', bg: 'bg-red-100', text: 'text-red-700', icon: Car, gradient: 'from-red-500 to-red-600', darkBg: 'dark:bg-red-900/40', darkText: 'dark:text-red-300', darkRing: 'dark:ring-red-700/50' },
      'Restaurant': { color: 'amber', bg: 'bg-amber-100', text: 'text-amber-700', icon: Utensils, gradient: 'from-amber-500 to-amber-600', darkBg: 'dark:bg-amber-900/40', darkText: 'dark:text-amber-300', darkRing: 'dark:ring-amber-700/50' },
      'Santé': { color: 'emerald', bg: 'bg-emerald-100', text: 'text-emerald-700', icon: Heart, gradient: 'from-emerald-500 to-emerald-600', darkBg: 'dark:bg-emerald-900/40', darkText: 'dark:text-emerald-300', darkRing: 'dark:ring-emerald-700/50' },
      'Par défaut': { color: 'gray', bg: 'bg-gray-100', text: 'text-gray-700', icon: Star, gradient: 'from-gray-500 to-gray-600', darkBg: 'dark:bg-gray-800/40', darkText: 'dark:text-gray-300', darkRing: 'dark:ring-gray-700/50' }
    };
    return categories[categoryName] || categories['Par défaut'];
  };

  // Fonction pour obtenir une couleur aléatoire mais cohérente pour les icônes clients
  const getClientIconColor = (id) => {
    const colors = [
      { bg: 'from-blue-100 to-blue-50', icon: 'text-blue-600', gradient: 'from-blue-500 to-blue-600', darkBg: 'dark:from-blue-900/40 dark:to-blue-900/20', darkIcon: 'dark:text-blue-400' },
      { bg: 'from-purple-100 to-purple-50', icon: 'text-purple-600', gradient: 'from-purple-500 to-purple-600', darkBg: 'dark:from-purple-900/40 dark:to-purple-900/20', darkIcon: 'dark:text-purple-400' },
      { bg: 'from-green-100 to-green-50', icon: 'text-green-600', gradient: 'from-green-500 to-green-600', darkBg: 'dark:from-green-900/40 dark:to-green-900/20', darkIcon: 'dark:text-green-400' },
      { bg: 'from-orange-100 to-orange-50', icon: 'text-orange-600', gradient: 'from-orange-500 to-orange-600', darkBg: 'dark:from-orange-900/40 dark:to-orange-900/20', darkIcon: 'dark:text-orange-400' },
      { bg: 'from-pink-100 to-pink-50', icon: 'text-pink-600', gradient: 'from-pink-500 to-pink-600', darkBg: 'dark:from-pink-900/40 dark:to-pink-900/20', darkIcon: 'dark:text-pink-400' },
      { bg: 'from-indigo-100 to-indigo-50', icon: 'text-indigo-600', gradient: 'from-indigo-500 to-indigo-600', darkBg: 'dark:from-indigo-900/40 dark:to-indigo-900/20', darkIcon: 'dark:text-indigo-400' },
    ];
    return colors[id % colors.length];
  };

  const getStatusStyle = (status) => {
    const config = {
      converted: { labelKey: 'status.converted', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', dot: 'bg-emerald-500', darkBg: 'dark:bg-emerald-900/40', darkText: 'dark:text-emerald-300', darkRing: 'dark:ring-emerald-700' },
      in_progress: { labelKey: 'status.in_progress', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', dot: 'bg-amber-500', darkBg: 'dark:bg-amber-900/40', darkText: 'dark:text-amber-300', darkRing: 'dark:ring-amber-700' },
    };
    const match = config[status] || { labelKey: null, bg: 'bg-gray-50', text: 'text-gray-600', ring: 'ring-gray-200', dot: 'bg-gray-400', darkBg: 'dark:bg-gray-800/40', darkText: 'dark:text-gray-300', darkRing: 'dark:ring-gray-700' };
    return { ...match, label: match.labelKey ? t(match.labelKey) : (status || '-') };
  };

  const getPriorityStyle = (priority) => {
    const config = {
      low: { labelKey: 'priority.low', bg: 'bg-slate-50', text: 'text-slate-600', ring: 'ring-slate-200', dot: 'bg-slate-400', darkBg: 'dark:bg-slate-800/40', darkText: 'dark:text-slate-300', darkRing: 'dark:ring-slate-700' },
      medium: { labelKey: 'priority.medium', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', dot: 'bg-amber-500', darkBg: 'dark:bg-amber-900/40', darkText: 'dark:text-amber-300', darkRing: 'dark:ring-amber-700' },
      high: { labelKey: 'priority.high', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-200', dot: 'bg-red-500', darkBg: 'dark:bg-red-900/40', darkText: 'dark:text-red-300', darkRing: 'dark:ring-red-700' },
    };
    const match = config[priority] || { labelKey: null, bg: 'bg-gray-50', text: 'text-gray-600', ring: 'ring-gray-200', dot: 'bg-gray-400', darkBg: 'dark:bg-gray-800/40', darkText: 'dark:text-gray-300', darkRing: 'dark:ring-gray-700' };
    return { ...match, label: match.labelKey ? t(match.labelKey) : (priority || '-') };
  };

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        ...(filters.city && { city: filters.city }),
        ...(filters.category_id && { category_id: filters.category_id }),
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
      };
      const response = await api.get("/clients", { params });
      const payload = response.data || {};
      const clientsData = payload.data || [];
      // Laravel paginate returns meta at root level
      const metaData = {
        current_page: payload.current_page,
        last_page: payload.last_page,
        per_page: payload.per_page,
        total: payload.total,
        from: payload.from,
        to: payload.to,
      };
      setClients(clientsData);
      setMeta(metaData);

      setStats({
        total: metaData.total || clientsData.length,
        converted: clientsData.filter(client => client.status === "converted").length,
        inProgress: clientsData.filter(client => client.status === "in_progress").length,
        highPriority: clientsData.filter(client => client.priority === "high").length,
      });
    } catch (error) {
      console.error("Erreur chargement clients:", error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    const handleLeadEvent = () => {
      fetchClients();
    };

    window.addEventListener('leadUpdated', handleLeadEvent);
    window.addEventListener('leadCreated', handleLeadEvent);

    return () => {
      window.removeEventListener('leadUpdated', handleLeadEvent);
      window.removeEventListener('leadCreated', handleLeadEvent);
    };
  }, [fetchClients]);

  const filteredClients = clients.filter(client =>
    searchText.trim() === "" ||
    client.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    client.city?.toLowerCase().includes(searchText.toLowerCase()) ||
    client.contact_email?.toLowerCase().includes(searchText.toLowerCase()) ||
    client.contact_phone?.includes(searchText)
  );

  const handleDelete = (id) => {
    setClientToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!clientToDelete) return;
    try {
      await api.delete(`/clients/${clientToDelete}`);
      fetchClients();
    } catch (error) {
      console.error("Erreur suppression:", error);
    } finally {
      setShowDeleteConfirm(false);
      setClientToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setClientToDelete(null);
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await api.get("/clients/template", { responseType: 'blob', timeout: 30000 });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'client_template.xlsx');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showToast(t('clients.template_success'), 'success');
    } catch (error) {
      showToast(t('clients.template_error'), 'error');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        status: filters.status || '',
        city: filters.city || '',
        priority: filters.priority || '',
        category_id: filters.category_id || '',
        search: searchText || '',
      });

      const response = await api.get(`/clients/export?${params}`, {
        responseType: 'blob',
        timeout: 60000,
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `clients_export_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showToast(t('clients.export_success'), 'success');
    } catch (error) {
      console.error('Erreur export:', error);
      showToast(t('clients.export_error'), 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv', 'application/vnd.ms-excel'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|csv)$/i)) {
      showToast(t('clients.file_type_error'), 'error');
      e.target.value = null;
      return;
    }

    setImporting(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/clients/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      if (response.data.errors && response.data.errors.length > 0) {
        setImportErrors(response.data.errors);
        showToast(`${t('clients.import_complete')} ${response.data.errors.length} ${t('clients.import_errors')}`, 'warning');
        console.error('Erreurs d\'import:', response.data.errors);
      } else {
        showToast(`${t('clients.import_success')} ${response.data.imported_count || ''}`, 'success');
      }

      await fetchClients();
    } catch (error) {
      console.error('Erreur import:', error);
      showToast(error.response?.data?.message || t('clients.import_error'), 'error');
    } finally {
      setImporting(false);
      e.target.value = null;
    }
  };

  const resetFilters = () => {
    setFilters({ city: "", category_id: "", status: "", priority: "" });
    setSearchText("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent dark:from-slate-100 dark:to-slate-300">
                  {t('clients.title')}
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">{t('clients.description')}</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={fetchClients} className="p-2.5 rounded-xl bg-white border border-gray-200 dark:border-slate-700/50 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-all" title={t('clients.refresh')}>
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={handleExport}
                  disabled={exporting}
                  className="p-2.5 rounded-xl bg-white border border-gray-200 dark:border-slate-700/50 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  title={t('clients.export')}
                >
                  {exporting ? (
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={handleDownloadTemplate}
                  className="px-3 py-2.5 rounded-xl bg-white border border-gray-200 dark:border-slate-700/50 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-all duration-200 text-xs font-medium flex items-center gap-1.5"
                  title={t('clients.template')}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  {t('clients.template')}
                </button>
                <label className="relative cursor-pointer">
                  <input
                    type="file"
                    accept=".xlsx,.csv"
                    onChange={handleImport}
                    disabled={importing}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className={`p-2.5 rounded-xl bg-white border border-gray-200 dark:border-slate-700/50 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-all duration-200 ${importing ? 'opacity-50' : ''}`} title={t('clients.import')}>
                    {importing ? (
                      <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                  </div>
                </label>
                <PermissionGuard action="create">
                  <button
                    onClick={() => { setEditingClient(null); setShowForm(true); }}
                    className="group px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                    {t('clients.new_client')}
                  </button>
                </PermissionGuard>
              </div>
            </div>

            {/* Cartes statistiques */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-gray-100 dark:border-slate-700/30 shadow-sm hover:shadow-md transition-all dark:bg-slate-800/40">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('clients.total_clients')}</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{stats.total}</p>
                    <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {stats.total > 0 ? `${stats.total} ${t('common.total').toLowerCase()}` : t('clients.no_clients')}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center dark:bg-blue-900/40">
                    <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-100 dark:border-slate-700/30 shadow-sm hover:shadow-md transition-all dark:bg-slate-800/40">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('clients.converted')}</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1 dark:text-emerald-400">{stats.converted}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{t('clients.converted_desc')}</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center dark:bg-emerald-900/40">
                    <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-100 dark:border-slate-700/30 shadow-sm hover:shadow-md transition-all dark:bg-slate-800/40">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('clients.in_progress')}</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1 dark:text-amber-400">{stats.inProgress}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{t('clients.in_progress_desc')}</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center dark:bg-amber-900/40">
                    <Target className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-100 dark:border-slate-700/30 shadow-sm hover:shadow-md transition-all dark:bg-slate-800/40">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('clients.high_priority')}</p>
                    <p className="text-3xl font-bold text-red-600 mt-1 dark:text-red-400">{stats.highPriority}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{t('clients.high_priority_desc')}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center dark:bg-red-900/40">
                    <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Barre de recherche et filtres */}
          <div className="bg-white rounded-2xl border border-gray-100 dark:border-slate-700/30 shadow-sm mb-6 dark:bg-slate-800/40 dark:shadow-lg">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder={t('clients.search')}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-sm dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                
                <div className="flex items-center gap-3 flex-wrap">
                  <select
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">{t('clients.all_cities')}</option>
                    <option value="Casablanca">📍 Casablanca</option>
                    <option value="Rabat">📍 Rabat</option>
                    <option value="Marrakech">📍 Marrakech</option>
                    <option value="Fès">📍 Fès</option>
                    <option value="Tanger">📍 Tanger</option>
                    <option value="Agadir">📍 Agadir</option>
                  </select>

                  <select
                    value={filters.category_id}
                    onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">{t('clients.all_categories')}</option>
                  </select>

                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">{t('clients.all_statuses')}</option>
                    <option value="in_progress">{t('clients.in_progress_status')}</option>
                    <option value="converted">{t('clients.converted_status')}</option>
                  </select>

                  <select
                    value={filters.priority}
                    onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                    className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700/50 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white appearance-none"
                  >
                    <option value="">{t('clients.all_priorities')}</option>
                    <option value="low">{t('clients.low_priority')}</option>
                    <option value="medium">{t('clients.medium_priority')}</option>
                    <option value="high">{t('clients.high_priority_label')}</option>
                  </select>

                  {(filters.city || filters.category_id || filters.status || filters.priority || searchText) && (
                    <button
                      onClick={resetFilters}
                      className="px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-700/50 hover:bg-gray-200 dark:hover:bg-slate-600/30 text-gray-600 dark:text-slate-400 text-sm font-medium transition-all flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t('clients.reset')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Tableau des clients */}
          <div className="bg-white rounded-2xl border border-gray-100 dark:border-slate-700/30 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:shadow-lg">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gray-50/50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-slate-400">
                  {filteredClients.length} client{filteredClients.length > 1 ? 's' : ''} {t('clients.found')}{filteredClients.length > 1 ? `(${t('clients.found_plural')})` : ''}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-700/30">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.client_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.contact_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.location_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.status_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.priority_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.category_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.notes_column')}</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('clients.actions_column')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-700/30">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-10 h-10">
                            <div className="w-10 h-10 border-3 border-gray-200 dark:border-slate-700/50 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-slate-400">{t('clients.loading')}</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredClients.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-700/50 flex items-center justify-center">
                            <Users className="w-8 h-8 text-gray-400 dark:text-slate-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{t('clients.no_clients')}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{t('clients.no_clients_hint')}</p>
                          </div>
                          <PermissionGuard action="create"><button onClick={() => { setEditingClient(null); setShowForm(true); }} className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-colors">
                            {t('clients.create_client')}
                          </button></PermissionGuard>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredClients.map(client => {
                      const iconColor = getClientIconColor(client.id);
                      const categoryStyle = getCategoryStyle(client.category?.name);
                      const CategoryIcon = categoryStyle.icon;
                      
                      return (
                        <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors duration-150 group cursor-pointer" onClick={() => navigate(`/clients/${client.id}`)}>
                          {/* Colonne Client avec icône colorée */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${iconColor.bg} ${iconColor.darkBg || ''} flex items-center justify-center shadow-sm`}>
                                <Building2 className={`w-5 h-5 ${iconColor.icon} ${iconColor.darkIcon || ''}`} />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">{client.name}</p>
                                <p className="text-xs text-gray-400 dark:text-slate-500">ID: #{client.id}</p>
                              </div>
                            </div>
                          </td>
                          
                          {/* Colonne Contact - Icônes neutres (grises) */}
                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              {client.contact_name && (
                                <p className="text-sm text-gray-600 dark:text-slate-400 flex items-center gap-1.5">
                                  <UserCheck className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                                  {client.contact_name}
                                </p>
                              )}
                              {client.contact_email && (
                                <p className="text-xs text-gray-400 dark:text-slate-500 flex items-center gap-1.5">
                                  <Mail className="w-3 h-3 text-gray-400 dark:text-slate-500" />
                                  {client.contact_email}
                                </p>
                              )}
                              {client.contact_phone && (
                                <p className="text-xs text-gray-400 dark:text-slate-500 flex items-center gap-1.5">
                                  <Phone className="w-3 h-3 text-gray-400 dark:text-slate-500" />
                                  {client.contact_phone}
                                </p>
                              )}
                            </div>
                          </td>
                          
                          {/* Colonne Localisation - Icône neutre (grise) */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 dark:text-slate-500" />
                              <span className="text-sm text-gray-600 dark:text-slate-400">{client.city || "-"}</span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            {(() => {
                              const statusStyle = getStatusStyle(client.status);
                              return (
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${statusStyle.bg} ${statusStyle.text} ring-1 ${statusStyle.ring} ${statusStyle.darkBg || ''} ${statusStyle.darkText || ''} ${statusStyle.darkRing || ''}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}></span>
                                  {statusStyle.label}
                                </span>
                              );
                            })()}
                          </td>
                          <td className="px-6 py-4">
                            {(() => {
                              const priorityStyle = getPriorityStyle(client.priority);
                              return (
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${priorityStyle.bg} ${priorityStyle.text} ring-1 ${priorityStyle.ring} ${priorityStyle.darkBg || ''} ${priorityStyle.darkText || ''} ${priorityStyle.darkRing || ''}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`}></span>
                                  {priorityStyle.label}
                                </span>
                              );
                            })()}
                          </td>
                          
                          {/* Colonne Catégorie avec Chip stylisé et icône colorée */}
                          <td className="px-6 py-4">
                            {client.category?.name ? (
                              <div className="inline-flex items-center gap-2">
                                <div className={`p-1.5 rounded-lg ${categoryStyle.bg} ${categoryStyle.darkBg || ''}`}>
                                  <CategoryIcon className={`w-3.5 h-3.5 ${categoryStyle.text} ${categoryStyle.darkText || ''}`} />
                                </div>
                                <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold ${categoryStyle.bg} ${categoryStyle.text} ring-1 ring-inset ring-current/20 ${categoryStyle.darkBg || ''} ${categoryStyle.darkText || ''} ${categoryStyle.darkRing || ''}`}>
                                  {client.category.name}
                                </span>
                              </div>
                            ) : (
                              <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium bg-gray-100 text-gray-500 dark:bg-slate-800/40 dark:text-slate-400">
                                {t('clients.not_categorized')}
                              </span>
                            )}
                           </td>
                          
                      
                         {/* Colonne Notes - Aperçu court sans tooltip */}
<td className="px-6 py-4 max-w-xs">
  {client.notes ? (
    <div className="flex items-center gap-1.5">
      <StickyNote className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
      <p className="text-xs text-gray-600 dark:text-slate-400 line-clamp-2">
        {client.notes.length > 60 ? client.notes.substring(0, 60) + '...' : client.notes}
      </p>
    </div>
  ) : (
    <div className="flex items-center gap-1.5">
      <StickyNote className="w-3.5 h-3.5 text-gray-300 dark:text-slate-600 flex-shrink-0" />
      <p className="text-xs text-gray-300 dark:text-slate-600 italic">{t('clients.no_notes')}</p>
    </div>
  )}
</td>
                          
                          {/* Colonne Actions avec boutons stylisés */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={(e) => { e.stopPropagation(); navigate(`/clients/${client.id}`); }}
                                className="p-2 rounded-xl text-gray-400 dark:text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 group/btn"
                                title={t('clients.view_details')}
                              >
                                <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button>
                              <PermissionGuard action="edit"><button
                                onClick={(e) => { e.stopPropagation(); setEditingClient(client); setShowForm(true); }}
                                className="p-2 rounded-xl text-gray-400 dark:text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-all duration-200 group/btn"
                                title={t('clients.edit')}
                              >
                                <Edit2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                              </button></PermissionGuard>
                              <PermissionGuard action="delete"><button
                                onClick={(e) => { e.stopPropagation(); handleDelete(client.id); }}
                                className="p-2 rounded-xl text-gray-400 dark:text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200 group/btn"
                                title={t('clients.delete')}
                              >
                                <Trash2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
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
              <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gray-50/50 dark:bg-slate-800/50">
                <div className="text-sm text-gray-500 dark:text-slate-400">
                  {t('clients.page')} {page} {t('clients.of')} {meta.last_page}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(p => p-1)}
                    disabled={page <= 1}
                    className={`p-2 rounded-lg transition-all flex items-center gap-1 text-sm font-medium ${
                      page <= 1 ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700/30 hover:shadow-sm'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {t('clients.previous')}
                  </button>
                  <button
                    onClick={() => setPage(p => p+1)}
                    disabled={page >= meta.last_page}
                    className={`p-2 rounded-lg transition-all flex items-center gap-1 text-sm font-medium ${
                      page >= meta.last_page ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700/30 hover:shadow-sm'
                    }`}
                  >
                    {t('clients.next')}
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
        <ClientForm
          client={editingClient}
          onCancel={() => setShowForm(false)}
          onSuccess={fetchClients}
        />
      )}
      
      {/* Modal de confirmation stylisé */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-lg flex items-center justify-center z-50 animate-in fade-in duration-300">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden border border-white/20 dark:border-slate-700/30 animate-in scale-95 duration-300">
            <div className="relative bg-gradient-to-r from-red-600/10 to-rose-600/10 p-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500 rounded-full blur-lg opacity-50 animate-pulse"></div>
                  <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center shadow-lg">
                    <Trash2 className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-slate-200">{t('clients.delete_confirm_title')}</h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{t('clients.delete_confirm_msg')}</p>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="bg-gradient-to-r from-red-50/50 to-rose-50/50 rounded-xl p-4 backdrop-blur-sm border border-red-100 dark:border-red-900/50">
                <p className="text-center text-gray-700 dark:text-slate-300 font-medium">
                  {t('clients.delete_confirm_client')}
                </p>
                <div className="flex items-center justify-center gap-4 mt-3 text-xs text-gray-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <div className="w-1 h-1 rounded-full bg-red-400"></div>
                    {t('clients.delete_warning')}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="p-6 pt-0 flex gap-3">
              <button
                onClick={cancelDelete}
                className="flex-1 px-4 py-2.5 rounded-xl bg-white border-2 border-gray-200 dark:border-slate-700/50 text-gray-600 dark:text-slate-400 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-slate-700/30 hover:border-gray-300 dark:hover:border-slate-600 transition-all duration-200 shadow-sm"
              >
                {t('clients.delete_no')}
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white text-sm font-semibold shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 group"
              >
                <Trash2 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                {t('clients.delete_yes')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl backdrop-blur-sm border transition-all duration-500 animate-in slide-in-from-bottom-2 ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
          toast.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
          'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-center gap-2.5">
            {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> :
             toast.type === 'warning' ? <AlertCircle className="w-4 h-4" /> :
             <AlertCircle className="w-4 h-4" />}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Modal erreurs d'import */}
      {importErrors && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setImportErrors(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[80vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold text-slate-800">{t('clients.import_errors_title')} ({importErrors.length})</h3>
              </div>
              <button onClick={() => setImportErrors(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto max-h-[60vh] space-y-2">
              {importErrors.map((err, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-100">
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-red-700">{err}</span>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setImportErrors(null)}
                className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all duration-300"
              >
                {t('clients.got_it')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}