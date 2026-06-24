import { useState, useEffect, useMemo } from 'react';
import { useAuth } from "../../context/AuthContext";
import PermissionGuard from '../../components/PermissionGuard';
import { Plus, Search, RefreshCw, CreditCard, FileText, ArrowUpRight, AlertTriangle, CheckCircle2, TrendingUp, Users, XCircle, Clock, DollarSign, Percent, FolderKanban, Eye, Edit2, Trash2, Ban } from 'lucide-react';
import { getSubscriptions, updateSubscription, deleteSubscription } from '../../services/subscriptionService';
import { getInvoices, createInvoice, addPayment } from '../../services/invoiceService';
import { getPayments } from '../../services/paymentService';
import { getClients } from '../../services/clientService';
import { getProducts } from '../../services/productService';
import { useSettings } from "../../context/SettingsContext";
import SubscriptionTable from './SubscriptionTable';
import InvoiceTable from './InvoiceTable';
import PaymentTable from './PaymentTable';
import AnalyticsTab from './AnalyticsTab';
import SubscriptionForm from './SubscriptionForm';
import SubscriptionDetailDrawer from './SubscriptionDetailDrawer';
import InvoiceDetail from '../invoices/InvoiceDetail';
import PaymentDetail from '../payments/PaymentDetail';
import RecordPaymentModal from './RecordPaymentModal';

const TAB_OPTIONS = [
  { id: 'subscriptions', label: 'subscriptions.title' },
  { id: 'invoices', label: 'subscriptions.invoice_table' },
  { id: 'payments', label: 'subscriptions.payment_table' },
  { id: 'analytics', label: 'subscriptions.analytics' },
];

export default function Subscriptions() {
  const { user } = useAuth();
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const [activeTab, setActiveTab] = useState('subscriptions');
  const [subscriptions, setSubscriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [editSubscription, setEditSubscription] = useState(null);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [recordPaymentInvoice, setRecordPaymentInvoice] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: '', clientId: '', paymentStatus: '', dateFrom: '', dateTo: '' });

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    expired: 0,
    suspended: 0,
    totalRevenue: 0,
    pendingRevenue: 0,
    overdueCount: 0,
    monthlyRevenue: 0,
    annualRevenue: 0,
  });

  const loadData = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const [subsRes, invoicesRes, paymentsRes, clientsRes, productsRes] = await Promise.all([
        getSubscriptions({ per_page: 100 }),
        getInvoices({ per_page: 100 }),
        getPayments({ per_page: 100 }),
        getClients({ per_page: 100 }),
        getProducts(),
      ]);

      const subscriptionsData = subsRes.data?.data || subsRes.data || [];
      const invoicesData = invoicesRes.data?.data || invoicesRes.data || [];
      const paymentsData = paymentsRes.data?.data || paymentsRes.data || [];

      setSubscriptions(subscriptionsData);
      setInvoices(invoicesData);
      setPayments(paymentsData);
      setClients(clientsRes.data?.data || clientsRes.data || []);
      setProducts(productsRes.data?.data || productsRes.data || []);

      const totalSubscriptions = subscriptionsData.length;
      const activeSubscriptions = subscriptionsData.filter((sub) => sub.status === 'active').length;
      const pendingSubscriptions = subscriptionsData.filter((sub) => sub.status === 'pending').length;
      const expiredSubscriptions = subscriptionsData.filter((sub) => sub.status === 'expired').length;
      const suspendedSubscriptions = subscriptionsData.filter((sub) => sub.status === 'suspended').length;

      const totalRevenue = invoicesData
        .filter((inv) => inv.status === 'paid')
        .reduce((sum, inv) => sum + Number(inv.amount || 0), 0);

      const monthlyRevenue = subscriptionsData.reduce((sum, sub) => {
        if (sub.status !== 'active') return sum;
        const amount = Number(sub.total_amount || sub.product?.price || 0);
        if (!amount) return sum;
        const cycle = sub.billing_cycle || sub.type;
        return sum + (cycle === 'yearly' ? amount / 12 : amount);
      }, 0);

      const annualRevenue = monthlyRevenue * 12;

      const pendingRevenue = invoicesData
        .filter((inv) => inv.status === 'pending')
        .reduce((sum, inv) => sum + Number(inv.amount || 0), 0);

      const overdueCount = invoicesData.filter((invoice) => invoice.status === 'overdue').length;

      setStats({
        total: totalSubscriptions,
        active: activeSubscriptions,
        pending: pendingSubscriptions,
        expired: expiredSubscriptions,
        suspended: suspendedSubscriptions,
        totalRevenue,
        pendingRevenue,
        overdueCount,
        monthlyRevenue,
        annualRevenue,
      });

    } catch (error) {
      console.error(error);
      setErrorMessage(t('subscriptions.load_error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      const searchValue = filters.search.toLowerCase();
      const clientName = sub.client?.name?.toLowerCase() || '';
      const productName = sub.product?.name?.toLowerCase() || '';
      const statusMatch = !filters.status || sub.status === filters.status;
      const searchMatch = !searchValue || clientName.includes(searchValue) || productName.includes(searchValue) || String(sub.id).includes(searchValue);
      const clientMatch = !filters.clientId || sub.client_id === Number(filters.clientId);
      const dateFromMatch = !filters.dateFrom || new Date(sub.start_date) >= new Date(filters.dateFrom);
      const dateToMatch = !filters.dateTo || new Date(sub.end_date) <= new Date(filters.dateTo);
      return statusMatch && searchMatch && clientMatch && dateFromMatch && dateToMatch;
    });
  }, [subscriptions, filters]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const searchValue = filters.search.toLowerCase();
      const clientName = invoice.client?.name?.toLowerCase() || '';
      const statusMatch = !filters.paymentStatus || invoice.status === filters.paymentStatus;
      const searchMatch = !searchValue || clientName.includes(searchValue) || String(invoice.id).includes(searchValue);
      const clientMatch = !filters.clientId || invoice.client_id === Number(filters.clientId);
      const dateFromMatch = !filters.dateFrom || new Date(invoice.issued_date) >= new Date(filters.dateFrom);
      const dateToMatch = !filters.dateTo || new Date(invoice.due_date) <= new Date(filters.dateTo);
      return statusMatch && searchMatch && clientMatch && dateFromMatch && dateToMatch;
    });
  }, [invoices, filters]);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const searchValue = filters.search.toLowerCase();
      const clientName = payment.invoice?.client?.name?.toLowerCase() || '';
      const searchMatch = !searchValue || clientName.includes(searchValue) || String(payment.invoice?.id).includes(searchValue);
      return searchMatch;
    });
  }, [payments, filters.search]);

  const openCreateModal = () => {
    setEditSubscription(null);
    setShowSubscriptionModal(true);
  };

  const handleSubscriptionSaved = async () => {
    setShowSubscriptionModal(false);
    setSuccessMessage(t('subscriptions.updated'));
    await loadData();
  };

  const handleDeleteSubscription = async (sub) => {
    if (!window.confirm(t('subscriptions.delete_confirm'))) return;
    try {
      await deleteSubscription(sub.id);
      await loadData();
      setSuccessMessage(t('subscriptions.deleted'));
    } catch (error) {
      setErrorMessage(t('subscriptions.delete_error'));
    }
  };

  const handleGenerateInvoice = async (sub) => {
    try {
      await createInvoice({ subscription_id: sub.id });
      setSuccessMessage(t('subscriptions.invoice_generated'));
      await loadData();
    } catch (error) {
      setErrorMessage(t('subscriptions.invoice_generate_error'));
    }
  };

  const handleRecordPayment = (invoice) => {
    setRecordPaymentInvoice(invoice);
  };

  const handleExportInvoice = (invoice) => {
    const url = `/api/invoices/${invoice.id}/pdf`;
    window.open(url, '_blank');
  };

  const tabLabels = useMemo(() => TAB_OPTIONS.map(tab => ({ ...tab, label: t(tab.label) })), [t]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none transition-colors duration-300">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent dark:from-slate-100 dark:to-slate-300">
                  {t('subscriptions.title')}
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">{t('subscriptions.description')}</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => loadData()}
                  className="p-2.5 rounded-xl bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 text-gray-600 hover:bg-slate-50 dark:hover:bg-slate-700/30 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200"
                  title={t('subscriptions.refresh')}
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <PermissionGuard action="create">
                  <button
                    onClick={openCreateModal}
                    className="group relative px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
                    {t('subscriptions.new')}
                  </button>
                </PermissionGuard>
              </div>
            </div>

            {/* Primary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.total_subscriptions')}</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{formatNumber(stats.total)}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">{t('subscriptions.all_time')}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/40 rounded-xl flex items-center justify-center">
                    <FolderKanban className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.active_subscriptions')}</p>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatNumber(stats.active)}</p>
                    <p className="text-xs text-green-600 dark:text-green-400 mt-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {t('subscriptions.current_subs')}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.pending_subscriptions')}</p>
                    <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{formatNumber(stats.pending)}</p>
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {t('subscriptions.waiting_activation')}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.expired_subscriptions')}</p>
                    <p className="text-3xl font-bold text-rose-600 dark:text-rose-400 mt-1">{formatNumber(stats.expired)}</p>
                    <p className="text-xs text-red-600 dark:text-red-400 mt-2 flex items-center gap-1">
                      <XCircle className="w-3 h-3" />
                      {t('subscriptions.needs_renewal')}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/40 rounded-xl flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.total_revenue')}</p>
                    <p className="text-3xl font-bold text-gray-800 dark:text-slate-200 mt-1">{formatCurrency(stats.totalRevenue)}</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.monthly_revenue')}</p>
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(stats.monthlyRevenue)}</p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 flex items-center gap-1"><TrendingUp className="w-3 h-3" />MRR</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.annual_revenue')}</p>
                    <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-1">{formatCurrency(stats.annualRevenue)}</p>
                    <p className="text-xs text-purple-600 dark:text-purple-400 mt-2 flex items-center gap-1"><TrendingUp className="w-3 h-3" />ARR</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('subscriptions.pending_revenue')}</p>
                    <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{formatCurrency(stats.pendingRevenue)}</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/40 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50 mb-6">
            <div className="p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500" />
                  <input
                    type="text"
                    placeholder={t('subscriptions.search')}
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-sm"
                  />
                </div>
                
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="relative">
                    <select
                      value={filters.status}
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                    >
                      <option value="">{t('subscriptions.all_statuses')}</option>
                      <option value="active">✅ {t('subscriptions.active')}</option>
                      <option value="pending">⏳ {t('status.pending')}</option>
                      <option value="suspended">⏸️ {t('status.suspended')}</option>
                      <option value="expired">⏰ {t('subscriptions.expired')}</option>
                      <option value="cancelled">❌ {t('subscriptions.cancelled')}</option>
                    </select>
                  </div>
                  
                  <div className="relative">
                    <select
                      value={filters.clientId}
                      onChange={(e) => handleFilterChange('clientId', e.target.value)}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                    >
                      <option value="">{t('subscriptions.all_clients')}</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="relative">
                    <select
                      value={filters.paymentStatus}
                      onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                      className="pl-3 pr-8 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none cursor-pointer bg-white dark:bg-slate-800 appearance-none"
                    >
                      <option value="">{t('subscriptions.all_payments')}</option>
                      <option value="paid">✅ {t('subscriptions.paid')}</option>
                      <option value="unpaid">⏳ {t('subscriptions.unpaid')}</option>
                      <option value="overdue">🔴 {t('subscriptions.overdue_status')}</option>
                    </select>
                  </div>
                  
                  {(filters.status || filters.clientId || filters.paymentStatus || filters.search) && (
                    <button
                      onClick={() => {
                        setFilters({ search: '', status: '', clientId: '', paymentStatus: '', dateFrom: '', dateTo: '' });
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600/50 text-gray-600 dark:text-slate-400 text-sm font-medium transition-all duration-200 flex items-center gap-1.5"
                    >
                      {t('subscriptions.reset')}
                    </button>
                  )}
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-3 mt-4">
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 dark:bg-slate-800 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none"
                  placeholder={t('subscriptions.start_date')}
                />
                <span className="text-gray-400 dark:text-slate-500 text-sm">{t('common.to')}</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-300 dark:bg-slate-800 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none"
                  placeholder={t('subscriptions.end_date')}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="border-b border-gray-100 dark:border-slate-700/30">
              <nav className="flex gap-1 px-4">
                {tabLabels.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 text-sm font-medium transition-all duration-200 border-b-2 ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'notifications' && (
                      <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[10px] font-semibold text-white">
                        0
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'subscriptions' && (
                <SubscriptionTable
                  subscriptions={filteredSubscriptions}
                  loading={loading}
                  onView={(sub) => setSelectedSubscription(sub)}
                  onEdit={(sub) => { setEditSubscription(sub); setShowSubscriptionModal(true); }}
                  onDelete={handleDeleteSubscription}
                  onGenerateInvoice={handleGenerateInvoice}
                />
              )}

              {activeTab === 'invoices' && (
                <InvoiceTable
                  invoices={filteredInvoices}
                  loading={loading}
                  onView={(invoice) => setSelectedInvoice(invoice)}
                  onExport={handleExportInvoice}
                  onRecordPayment={handleRecordPayment}
                />
              )}

              {activeTab === 'payments' && (
                <PaymentTable payments={filteredPayments} loading={loading} onRefresh={loadData} onView={(payment) => setSelectedPayment(payment)} />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsTab invoices={invoices} subscriptions={subscriptions} payments={payments} />
              )}
            </div>
          </div>
        </div>
      </div>

      {showSubscriptionModal && (
        <SubscriptionForm
          subscription={editSubscription}
          onClose={() => setShowSubscriptionModal(false)}
          onSaved={handleSubscriptionSaved}
        />
      )}

      {selectedSubscription && (
        <SubscriptionDetailDrawer
          subscription={selectedSubscription}
          invoices={invoices}
          onClose={() => setSelectedSubscription(null)}
        />
      )}

      {selectedPayment && (
        <PaymentDetail
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onRefresh={loadData}
        />
      )}

      {selectedInvoice && (
        <InvoiceDetail
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onRefresh={loadData}
        />
      )}

      {recordPaymentInvoice && (
        <RecordPaymentModal
          invoice={recordPaymentInvoice}
          onClose={() => setRecordPaymentInvoice(null)}
          onSaved={() => {
            setRecordPaymentInvoice(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
