import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import {
  TrendingUp, Users, DollarSign, Clock, FileText, Download,
  Filter, RefreshCw, FileSpreadsheet, Calendar, CreditCard, Percent
} from 'lucide-react';
import { useSettings } from "../../context/SettingsContext";
import {
  getKpiSummary, getRevenueEvolution, getSubscriptionGrowth,
  getInvoiceStatusDistribution, getPaymentMethodsDistribution,
  getSubscriptionTypesDistribution, getRevenueByCustomer
} from '../../services/analyticsService';
import { getClients } from '../../services/clientService';
import { utils, writeFile } from 'xlsx';

const PIE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const formatPeriod = (period) => {
  if (!period) return '';
  const parts = period.split('-');
  if (parts.length === 2) return `${MONTHS[parseInt(parts[1])-1]||parts[1]} ${parts[0]}`;
  return period;
};

export default function AnalyticsTab({ invoices, subscriptions, payments }) {
  const { t, formatCurrency, formatNumber } = useSettings();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [clients, setClients] = useState([]);

  const [filters, setFilters] = useState({
    date_from: '', date_to: '', client_id: '',
    status: '', invoice_status: '', payment_status: ''
  });

  const [kpi, setKpi] = useState(null);
  const [revenueData, setRevenueData] = useState({ monthly: [], yearly: [] });
  const [growthData, setGrowthData] = useState(null);
  const [invoiceDist, setInvoiceDist] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [subTypes, setSubTypes] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v));

      const [kpiRes, revRes, growthRes, invDistRes, payMethodsRes, subTypesRes, custRes] = await Promise.all([
        getKpiSummary(params), getRevenueEvolution(params), getSubscriptionGrowth(params),
        getInvoiceStatusDistribution(params), getPaymentMethodsDistribution(params),
        getSubscriptionTypesDistribution(params), getRevenueByCustomer(params),
      ]);

      setKpi(kpiRes.data);
      setRevenueData(revRes.data);
      setGrowthData(growthRes.data);

      const distData = Object.entries(invDistRes.data).map(([name, value]) => ({ name, value }));
      setInvoiceDist(distData);

      const pmData = Object.entries(payMethodsRes.data).map(([name, value]) => ({ name, value }));
      setPaymentMethods(pmData);

      const stData = Object.entries(subTypesRes.data).map(([name, value]) => ({ name, value }));
      setSubTypes(stData);

      setTopCustomers(custRes.data);
    } catch (err) {
      console.error('Analytics fetch error:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  useEffect(() => {
    getClients({ per_page: 200 }).then(res => {
      setClients(res.data?.data || res.data || []);
    }).catch(() => {});
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ date_from: '', date_to: '', client_id: '', status: '', invoice_status: '', payment_status: '' });
  };

  const hasActiveFilters = Object.values(filters).some(v => v);

  const exportPdf = async () => {
    try {
      const element = document.getElementById('analytics-content');
      const { default: html2canvas } = await import('html2canvas');
      const { jsPDF } = await import('jspdf');
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a3');
      const imgWidth = 420;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('analytics-report.pdf');
    } catch (err) {
      console.error('PDF export error:', err);
    }
  };

  const exportExcel = () => {
    const wb = utils.book_new();

    if (kpi) {
      const kpiData = [[
        'Total Subscriptions', 'Active', 'Pending', 'Expired', 'Suspended',
        'Total Revenue', 'MRR', 'ARR', 'Pending Revenue', 'Overdue Count'
      ], [
        kpi.total_subscriptions, kpi.active_subscriptions, kpi.pending_subscriptions,
        kpi.expired_subscriptions, kpi.suspended_subscriptions,
        kpi.total_revenue, kpi.mrr, kpi.arr, kpi.pending_revenue, kpi.overdue_count
      ]];
      utils.book_append_sheet(wb, utils.aoa_to_sheet(kpiData), 'KPIs');
    }

    if (revenueData.monthly?.length) {
      const revData = revenueData.monthly.map(r => ({ Period: r.period, Revenue: r.revenue }));
      utils.book_append_sheet(wb, utils.json_to_sheet(revData), 'Revenue');
    }

    if (topCustomers?.length) {
      utils.book_append_sheet(wb, utils.json_to_sheet(topCustomers), 'Top Customers');
    }

    writeFile(wb, `analytics_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  if (loading && !kpi) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div id="analytics-content" className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 dark:bg-slate-800/40 dark:border-slate-700/50">
        <div className="flex flex-wrap items-center gap-3">
          <Filter className="w-4 h-4 text-gray-400" />
          <input type="date" value={filters.date_from} onChange={e => handleFilterChange('date_from', e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm dark:bg-slate-800 dark:text-slate-200" />
          <span className="text-gray-400 text-sm">to</span>
          <input type="date" value={filters.date_to} onChange={e => handleFilterChange('date_to', e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm dark:bg-slate-800 dark:text-slate-200" />
          <select value={filters.client_id} onChange={e => handleFilterChange('client_id', e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm dark:bg-slate-800 dark:text-slate-200">
            <option value="">All Customers</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={filters.status} onChange={e => handleFilterChange('status', e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm dark:bg-slate-800 dark:text-slate-200">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="expired">Expired</option>
            <option value="suspended">Suspended</option>
          </select>
          <button onClick={fetchAnalytics} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition">
            <RefreshCw className="w-4 h-4 text-gray-500" />
          </button>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-700 px-2">Clear</button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {kpi && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <KpiCard title="Total Subscriptions" value={formatNumber(kpi.total_subscriptions)} icon={Users} color="blue" />
          <KpiCard title="Active" value={formatNumber(kpi.active_subscriptions)} icon={TrendingUp} color="emerald" />
          <KpiCard title="Pending" value={formatNumber(kpi.pending_subscriptions)} icon={Clock} color="amber" />
          <KpiCard title="Expired" value={formatNumber(kpi.expired_subscriptions)} icon={Clock} color="rose" />
          <KpiCard title="Suspended" value={formatNumber(kpi.suspended_subscriptions)} icon={Users} color="orange" />
          <KpiCard title="Total Revenue" value={formatCurrency(kpi.total_revenue)} icon={DollarSign} color="indigo" />
          <KpiCard title="MRR" value={formatCurrency(kpi.mrr)} icon={TrendingUp} color="emerald" />
          <KpiCard title="ARR" value={formatCurrency(kpi.arr)} icon={DollarSign} color="purple" />
          <KpiCard title="Pending Revenue" value={formatCurrency(kpi.pending_revenue)} icon={Clock} color="amber" />
          <KpiCard title="Overdue Invoices" value={formatNumber(kpi.overdue_count)} icon={FileText} color="rose" />
        </div>
      )}

      {/* Export buttons */}
      <div className="flex gap-3">
        <button onClick={exportPdf} className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition flex items-center gap-2 text-sm font-medium">
          <Download className="w-4 h-4" /> Export PDF
        </button>
        <button onClick={exportExcel} className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 transition flex items-center gap-2 text-sm font-medium">
          <FileSpreadsheet className="w-4 h-4" /> Export Excel
        </button>
      </div>

      {error && <div className="text-red-500 text-sm">{error}</div>}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Revenue Evolution */}
        <ChartCard title="Revenue Evolution" subtitle="Monthly revenue from paid invoices">
          <div className="flex gap-2 mb-4">
            <button onClick={() => setRevenueData(prev => ({ ...prev, view: 'monthly' }))}
              className={`px-3 py-1 text-xs rounded-lg ${(!revenueData.view || revenueData.view === 'monthly') ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>Monthly</button>
            <button onClick={() => setRevenueData(prev => ({ ...prev, view: 'yearly' }))}
              className={`px-3 py-1 text-xs rounded-lg ${revenueData.view === 'yearly' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'}`}>Yearly</button>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={revenueData.view === 'yearly' ? revenueData.yearly : revenueData.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tickFormatter={formatPeriod} fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip formatter={(v) => formatCurrency(v)} labelFormatter={formatPeriod} />
              <Area type="monotone" dataKey="revenue" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.15} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Subscription Growth */}
        <ChartCard title="Subscription Growth" subtitle="New subscriptions per month">
          <div className="flex gap-2 mb-4">
            <button className="px-3 py-1 text-xs rounded-lg bg-indigo-100 text-indigo-700">New per Month</button>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={growthData?.new_per_month || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tickFormatter={formatPeriod} fontSize={11} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip labelFormatter={formatPeriod} />
              <Bar dataKey="count" fill="#4f46e5" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Invoice Status Distribution */}
        <ChartCard title="Invoice Status" subtitle="Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={invoiceDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {invoiceDist.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            {invoiceDist.map((d, idx) => (
              <span key={d.name} className="flex items-center gap-1 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </ChartCard>

        {/* Payment Methods Distribution */}
        <ChartCard title="Payment Methods" subtitle="Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={paymentMethods} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {paymentMethods.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[(idx+2) % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            {paymentMethods.map((d, idx) => (
              <span key={d.name} className="flex items-center gap-1 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[(idx+2) % PIE_COLORS.length] }} />
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </ChartCard>

        {/* Subscription Types Distribution */}
        <ChartCard title="Subscription Types" subtitle="Monthly vs Annual">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={subTypes} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                {subTypes.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[(idx+4) % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            {subTypes.map((d, idx) => (
              <span key={d.name} className="flex items-center gap-1 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[(idx+4) % PIE_COLORS.length] }} />
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </ChartCard>

        {/* Active vs Expired */}
        <ChartCard title="Active vs Expired" subtitle="Subscription status comparison">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={[
                { name: 'Active', value: growthData?.active_vs_expired?.active || 0 },
                { name: 'Expired', value: growthData?.active_vs_expired?.expired || 0 }
              ]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                <Cell fill="#10b981" />
                <Cell fill="#ef4444" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="flex items-center gap-1 text-xs"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Active: {growthData?.active_vs_expired?.active || 0}</span>
            <span className="flex items-center gap-1 text-xs"><span className="w-2 h-2 rounded-full bg-red-500" /> Expired: {growthData?.active_vs_expired?.expired || 0}</span>
          </div>
        </ChartCard>
      </div>

      {/* Top Customers Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm dark:bg-slate-800/40 dark:border-slate-700/50">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue by Customer</h3>
          <p className="text-sm text-gray-500">Top customers by paid invoice revenue</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Active Subs</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Total Revenue</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Paid Invoices</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-700/30">
              {topCustomers.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-sm text-gray-500">No data available</td></tr>
              ) : topCustomers.map((row, idx) => (
                <tr key={row.client_id || idx} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">Client #{row.client_id}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.active_subscriptions}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(row.total_revenue)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.paid_invoices}</td>
                  <td className="px-6 py-4 text-sm text-amber-600 font-medium">{formatCurrency(row.outstanding_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, color }) {
  const colorMap = {
    blue: 'bg-blue-100 text-blue-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    amber: 'bg-amber-100 text-amber-600',
    rose: 'bg-rose-100 text-rose-600',
    indigo: 'bg-indigo-100 text-indigo-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  };
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm hover:shadow-md transition dark:bg-slate-800/40 dark:border-slate-700/50">
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-gray-500 dark:text-slate-400 text-xs font-medium truncate">{title}</p>
          <p className="text-xl font-bold text-gray-800 dark:text-slate-200 mt-1">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorMap[color] || colorMap.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 dark:bg-slate-800/40 dark:border-slate-700/50">
      <div className="mb-4">
        <h3 className="text-md font-semibold text-gray-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-xs text-gray-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
