import { useState, useEffect, useCallback } from 'react';
import { getPayments, deletePayment } from '../../services/paymentService';
import { useSettings } from "../../context/SettingsContext";
import {
  Search, RefreshCw, Trash2, FolderKanban, Calendar, CreditCard,
  ChevronLeft, ChevronRight, TrendingUp, Wallet, Receipt, Users,
  X, Filter, Download, ArrowUpDown, ArrowUp, ArrowDown, Eye
} from 'lucide-react';
import { utils, writeFile } from 'xlsx';

export default function Payments() {
  const { t, formatDate, formatCurrency, formatDateTime, formatNumber } = useSettings();
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({});
  const [stats, setStats] = useState({
    monthlyTotal: 0,
    yearlyTotal: 0,
    totalCount: 0,
    avgPayment: 0
  });

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    paymentMethod: '',
    clientId: '',
    status: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [clientsList, setClientsList] = useState([]);

  const [sortField, setSortField] = useState('payment_date');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        search,
        start_date: filters.startDate,
        end_date: filters.endDate,
        payment_method: filters.paymentMethod,
        client_id: filters.clientId,
        status: filters.status,
        sort_by: sortField,
        sort_order: sortOrder
      };
      const res = await getPayments(params);
      const data = res.data?.data ?? res.data ?? [];
      const paymentsData = Array.isArray(data) ? data : [];
      setPayments(paymentsData);
      setMeta(res.data?.meta ?? {});

      const uniqueClients = [];
      const map = new Map();
      paymentsData.forEach(p => {
        if (p.invoice?.client && !map.has(p.invoice.client.id)) {
          map.set(p.invoice.client.id, p.invoice.client);
          uniqueClients.push(p.invoice.client);
        }
      });
      setClientsList(uniqueClients);

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      let monthlyTotal = 0, yearlyTotal = 0;
      paymentsData.forEach(payment => {
        const date = new Date(payment.payment_date);
        if (!payment.payment_date || isNaN(date.getTime())) return;
        const amount = Number(payment.amount) || 0;
        if (date.getFullYear() === currentYear && date.getMonth() === currentMonth) {
          monthlyTotal += amount;
        }
        if (date.getFullYear() === currentYear) {
          yearlyTotal += amount;
        }
      });
      const totalCount = paymentsData.length;
      const avgPayment = totalCount > 0 ? yearlyTotal / totalCount : 0;
      setStats({ monthlyTotal, yearlyTotal, totalCount, avgPayment });
    } catch (error) {
      console.error(t('payments.load_error'), error);
      setPayments([]);
      setMeta({});
    } finally {
      setLoading(false);
    }
  }, [page, search, filters, sortField, sortOrder]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleDelete = async (id) => {
    if (!window.confirm(t('payments.delete_confirm'))) return;
    try {
      await deletePayment(id);
      fetchPayments();
    } catch (error) {
      console.error(t('payments.delete_error'), error);
    }
  };

  const resetFilters = () => {
    setFilters({ startDate: '', endDate: '', paymentMethod: '', clientId: '' });
    setPage(1);
  };

  const resetSearch = () => {
    setSearch('');
    setPage(1);
  };

  const changePage = (newPage) => {
    if (newPage < 1 || newPage > (meta.last_page || 1)) return;
    setPage(newPage);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

 const exportToExcel = () => {
  const exportData = payments.map(p => ({
    [t('payments.date_column')]: p.payment_date,
    [t('payments.amount_column')]: formatCurrency(p.amount),
    [t('payments.method_column')]: p.payment_method === 'cash' ? t('payments.cash') : p.payment_method === 'bank' ? t('payments.bank') : t('payments.card'),
    [t('payments.invoice_column')]: `#${p.invoice?.id ?? '—'}`,
    [t('payments.client_column')]: p.invoice?.client?.name ?? '—'
  }));
  
  const ws = utils.json_to_sheet(exportData);
  const wb = utils.book_new();
  utils.book_append_sheet(wb, ws, t('payments.export_sheet_name'));
  writeFile(wb, `paiements_${new Date().toISOString().slice(0,10)}.xlsx`);
};

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 ml-1 inline opacity-50" />;
    return sortOrder === 'asc' ? <ArrowUp className="w-3.5 h-3.5 ml-1 inline" /> : <ArrowDown className="w-3.5 h-3.5 ml-1 inline" />;
  };

  const methodMap = {
    cash: t('payments.cash'),
    bank: t('payments.bank'),
    card: t('payments.card')
  };
  const methodColorMap = {
    cash: 'bg-green-100 text-green-700',
    bank: 'bg-blue-100 text-blue-700',
    card: 'bg-purple-100 text-purple-700'
  };

  const statusConfig = {
    paid: { label: t('status.paid'), bg: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle2 },
    pending: { label: t('status.pending'), bg: 'bg-amber-50', text: 'text-amber-700', icon: Clock },
    failed: { label: t('status.failed'), bg: 'bg-rose-50', text: 'text-rose-700', icon: AlertCircle },
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none transition-colors duration-300">
      <div className="p-6 lg:p-8">
        <div className="max-w-[1600px] mx-auto">
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  {t('payments.title')}
                </h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">{t('payments.description')}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={exportToExcel}
                  className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition flex items-center gap-2 text-sm font-medium"
                >
                  <Download className="w-4 h-4" />
                  {t('payments.export_excel')}
                </button>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`p-2.5 rounded-xl border ${showFilters ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-gray-200 dark:bg-slate-800 dark:border-slate-700 text-gray-600 dark:text-slate-400'} hover:bg-slate-50 dark:hover:bg-slate-700/30`}
                  title={t('payments.filters')}
                >
                  <Filter className="w-4 h-4" />
                </button>
                <button
                  onClick={fetchPayments}
                  className="p-2.5 rounded-xl bg-white border border-gray-200 dark:bg-slate-800 dark:border-slate-700 text-gray-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/30"
                  title={t('payments.refresh')}
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('payments.monthly_total')}</h3>
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="text-2xl font-bold text-gray-800 dark:text-slate-200">{formatCurrency(stats.monthlyTotal)}</div>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('payments.yearly_total')}</h3>
                  <Wallet className="w-5 h-5 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-gray-800 dark:text-slate-200">{formatCurrency(stats.yearlyTotal)}</div>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('payments.payment_count')}</h3>
                  <Receipt className="w-5 h-5 text-purple-500" />
                </div>
                <div className="text-2xl font-bold text-gray-800 dark:text-slate-200">{formatNumber(stats.totalCount)}</div>
              </div>
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-gray-500 dark:text-slate-400 text-sm font-medium">{t('payments.avg_payment')}</h3>
                  <Users className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="text-2xl font-bold text-gray-800 dark:text-slate-200">{formatCurrency(stats.avgPayment)}</div>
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
                    placeholder={t('payments.search')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 outline-none text-sm"
                  />
                </div>
                {search && (
                  <button
                    onClick={resetSearch}
                    className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-600/50 text-gray-600 dark:text-slate-400 text-sm font-medium transition flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    {t('payments.reset')}
                  </button>
                )}
              </div>

              {showFilters && (
                <div className="mt-5 pt-5 border-t border-gray-100 dark:border-slate-700/30">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1">{t('payments.start_date')}</label>
                      <input
                        type="date"
                        value={filters.startDate}
                        onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1">{t('payments.end_date')}</label>
                      <input
                        type="date"
                        value={filters.endDate}
                        onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1">{t('payments.payment_method')}</label>
                      <select
                        value={filters.paymentMethod}
                        onChange={(e) => setFilters({...filters, paymentMethod: e.target.value})}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 text-sm"
                      >
                        <option value="">{t('payments.all')}</option>
                        <option value="cash">{t('payments.cash')}</option>
                        <option value="bank">{t('payments.bank')}</option>
                        <option value="card">{t('payments.card')}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 dark:text-slate-400 mb-1">{t('payments.client')}</label>
                      <select
                        value={filters.clientId}
                        onChange={(e) => setFilters({...filters, clientId: e.target.value})}
                        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 text-sm"
                      >
                        <option value="">{t('payments.all')}</option>
                        {clientsList.map(client => (
                          <option key={client.id} value={client.id}>{client.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <button
                      onClick={resetFilters}
                      className="px-3 py-1.5 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-300"
                    >
                      {t('payments.reset_filters')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden dark:bg-slate-800/40 dark:border-slate-700/50">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gray-50/30 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <FolderKanban className="w-5 h-5 text-gray-400 dark:text-slate-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-slate-400">
                  {payments.length} {payments.length > 1 ? t('payments.found_plural') : t('payments.found')}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-700/30">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-slate-300" onClick={() => handleSort('payment_date')}>
                      {t('payments.date_column')} <SortIcon field="payment_date" />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-slate-300" onClick={() => handleSort('amount')}>
                      {t('payments.amount_column')} <SortIcon field="amount" />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('payments.method_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('payments.status_column')}</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('invoice_id')}>
                      {t('payments.invoice_column')} <SortIcon field="invoice_id" />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('client_name')}>
                      {t('payments.client_column')} <SortIcon field="client_name" />
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">{t('payments.actions_column')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/30">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-10 h-10">
                            <div className="w-10 h-10 border-3 border-slate-200 dark:border-slate-600 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-10 h-10 border-3 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-slate-400">{t('payments.loading')}</span>
                        </div>
                      </td>
                    </tr>
                  ) : payments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center">
                            <Receipt className="w-8 h-8 text-gray-400 dark:text-slate-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{t('payments.no_payments')}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{t('payments.no_payments_hint')}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                    ) : (
                      payments.map((payment) => {
                        const methodLabel = methodMap[payment.payment_method] || payment.payment_method || '—';
                        const methodColor = methodColorMap[payment.payment_method] || 'bg-gray-100 text-gray-700';
                        const status = statusConfig[payment.status] || statusConfig.pending;
                        const StatusIcon = status.icon || Clock;

                        return (
                          <tr key={payment.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors duration-150">
                            <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">{formatDate(payment.payment_date)}</td>
                            <td className="px-6 py-4 text-sm font-semibold text-emerald-600">{formatCurrency(payment.amount)}</td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${methodColor}`}>
                                {methodLabel}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${status.bg} ${status.text}`}>
                                <StatusIcon className="w-3 h-3" />
                                {status.label}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <a
                                href={`/invoices/${payment.invoice?.id}`}
                                className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 text-sm"
                              >
                                #{payment.invoice?.id ?? '—'} <Eye className="w-3.5 h-3.5" />
                              </a>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-500/20 dark:to-indigo-500/20 flex items-center justify-center">
                                  <Users className="w-4 h-4 text-blue-600" />
                                </div>
                                <span className="text-sm text-gray-700 dark:text-slate-300">{payment.invoice?.client?.name ?? '—'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => handleDelete(payment.id)}
                                className="p-2 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-200"
                                title={t('payments.delete')}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>

            {meta.last_page > 1 && (
              <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700/30 flex items-center justify-between bg-gray-50/30 dark:bg-slate-800/50">
                <div className="text-sm text-gray-500 dark:text-slate-400">
                  {t('payments.page')} {page} {t('payments.of')} {meta.last_page}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => changePage(page - 1)}
                    disabled={page <= 1}
                    className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-1 text-sm font-medium
                      ${page <= 1 ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm'}`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {t('payments.previous')}
                  </button>
                  <button
                    onClick={() => changePage(page + 1)}
                    disabled={page >= (meta.last_page || 1)}
                    className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-1 text-sm font-medium
                      ${page >= (meta.last_page || 1) ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed' : 'text-gray-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:shadow-sm'}`}
                  >
                    {t('payments.next')}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
}
