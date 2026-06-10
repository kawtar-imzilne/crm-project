import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { getTeamMembers } from "../../services/dashboardService";
import {
  Users, User as UserIcon, Target, Activity, Mail,
  PhoneCall, Briefcase, CheckCircle, Trophy, MapPin,
  Loader2, RefreshCw, BarChart3, TrendingUp, DollarSign,
  Search, ArrowUpDown, Filter, List, Grid, Star, Eye, Phone, FileText
} from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from "recharts";

const statusConfig = {
  new: { label: "status.new", bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-200", dot: "bg-blue-500" },
  contacted: { label: "status.contacted", bg: "bg-cyan-50", text: "text-cyan-700", ring: "ring-cyan-200", dot: "bg-cyan-500" },
  negotiation: { label: "status.negotiation", bg: "bg-purple-50", text: "text-purple-700", ring: "ring-purple-200", dot: "bg-purple-500" },
  converted: { label: "status.converted", bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500" },
  lost: { label: "status.lost", bg: "bg-rose-50", text: "text-rose-700", ring: "ring-rose-200", dot: "bg-rose-500" },
};

const getStatusStyle = (s) => statusConfig[s] || { label: "status.unknown", bg: "bg-gray-50", text: "text-gray-600", ring: "ring-gray-200", dot: "bg-gray-400" };

const PIE_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#ec4899"];

const MemberCard = ({ member, onClick, compact, t, formatCurrency }) => (
  compact ? (
    <tr className="border-b border-slate-50 hover:bg-indigo-50/30 transition-colors cursor-pointer" onClick={() => onClick(member.id)}>
      <td className="py-3 px-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0">
            {member.avatar_path ? (
              <img src={`http://localhost:8000/storage/${member.avatar_path}`} alt={member.name} className="h-full w-full object-cover" />
            ) : member.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <span className="font-medium text-slate-700 text-sm">{member.name}</span>
        </div>
      </td>
      <td className="text-center py-3 px-2 text-sm text-slate-600">{member.total_leads}</td>
      <td className="text-center py-3 px-2"><span className="text-emerald-600 font-medium text-sm">{member.converted_leads}</span></td>
      <td className="text-center py-3 px-2 text-sm text-slate-600">{member.activities_completed}</td>
      <td className="text-center py-3 px-2 text-sm font-medium text-slate-700">{formatCurrency(member.revenue)}</td>
      <td className="text-center py-3 px-2">
        <button className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all">
          <Eye className="w-4 h-4" />
        </button>
      </td>
    </tr>
  ) : (
    <button
      onClick={() => onClick(member.id)}
      className="text-left w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 hover:border-indigo-200 transition-all duration-300"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold shrink-0 shadow-md overflow-hidden">
          {member.avatar_path ? (
            <img src={`http://localhost:8000/storage/${member.avatar_path}`} alt={member.name} className="h-full w-full object-cover" />
          ) : member.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-800 truncate">{member.name}</p>
          <p className="text-xs text-slate-400 truncate">{member.email}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-blue-50 rounded-xl py-3 text-center">
          <p className="text-xl font-bold text-blue-700">{member.total_leads}</p>
          <p className="text-xs text-blue-500 mt-0.5">{t('team.leads')}</p>
        </div>
        <div className="bg-emerald-50 rounded-xl py-3 text-center">
          <p className="text-xl font-bold text-emerald-700">{member.converted_leads}</p>
          <p className="text-xs text-emerald-500 mt-0.5">{t('team.converted')}</p>
        </div>
        <div className="bg-purple-50 rounded-xl py-3 text-center">
          <p className="text-xl font-bold text-purple-700">{member.activities_completed}</p>
          <p className="text-xs text-purple-500 mt-0.5">{t('team.completed')}</p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Target className="w-3.5 h-3.5" />
          <span>{t('team.objectives_count').replace('{count}', member.objectives_count)}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <BarChart3 className="w-3.5 h-3.5" />
          <span className="font-semibold text-emerald-600">{formatCurrency(member.revenue)}</span>
        </div>
      </div>
    </button>
  )
);

export default function Team() {
  const { t, formatCurrency } = useSettings();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("name");

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getTeamMembers();
      setMembers(res.data.data || []);
    } catch {
      console.error("Failed to load team");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTeam() }, [fetchTeam]);

  const memberStats = useMemo(() => members.reduce(
    (acc, m) => ({
      leads: acc.leads + m.total_leads,
      converted: acc.converted + m.converted_leads,
      lost: acc.lost + m.lost_leads,
      revenue: acc.revenue + m.revenue,
      activities: acc.activities + m.activities_completed,
      objectives: acc.objectives + m.objectives_count,
      meetings: acc.meetings + (m.activities_by_type?.meetings || 0),
      calls: acc.calls + (m.activities_by_type?.calls || 0),
      tasks: acc.tasks + (m.activities_by_type?.tasks || 0),
    }),
    { leads: 0, converted: 0, lost: 0, revenue: 0, activities: 0, objectives: 0, meetings: 0, calls: 0, tasks: 0 }
  ), [members]);

  const conversionRate = memberStats.leads > 0
    ? Math.round((memberStats.converted / memberStats.leads) * 100)
    : 0;

  const filteredMembers = useMemo(() => {
    let list = [...members];
    if (searchText) {
      const q = searchText.toLowerCase();
      list = list.filter(m => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      switch (sortBy) {
        case "leads": return b.total_leads - a.total_leads;
        case "converted": return b.converted_leads - a.converted_leads;
        case "revenue": return b.revenue - a.revenue;
        case "activities": return b.activities_completed - a.activities_completed;
        default: return a.name.localeCompare(b.name);
      }
    });
    return list;
  }, [members, searchText, sortBy]);

  const activityData = useMemo(() => [
    { name: t('team.meetings'), value: memberStats.meetings, color: "#8b5cf6" },
    { name: t('team.calls'), value: memberStats.calls, color: "#10b981" },
    { name: t('team.tasks'), value: memberStats.tasks, color: "#3b82f6" },
  ].filter(d => d.value > 0), [memberStats, t]);

  const performanceData = useMemo(() =>
    members.map(m => ({ name: m.name.split(" ")[0], leads: m.total_leads, converts: m.converted_leads })),
  [members]);

  const revenueData = useMemo(() =>
    members.map(m => ({ name: m.name.split(" ")[0], revenu: m.revenue })),
  [members]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-500 text-sm font-medium">{t('team.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                {t('team.title')}
              </h1>
              <p className="text-sm text-slate-400 mt-1">{t('team.performance')}</p>
            </div>
          </div>
          <button onClick={fetchTeam} className="flex items-center gap-2 px-4 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all duration-200 shadow-sm">
            <RefreshCw className="w-4 h-4" />
            {t('team.refresh')}
          </button>
        </div>

        {/* Stats Cards Row */}
        {members.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-center gap-2 text-blue-600 mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-xs font-medium">{t('team.members')}</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{members.length}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-center gap-2 text-emerald-600 mb-1">
                  <Target className="w-4 h-4" />
                  <span className="text-xs font-medium">{t('team.leads')}</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{memberStats.leads}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-center gap-2 text-indigo-600 mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-xs font-medium">{t('team.conversion')}</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{conversionRate}%</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-center gap-2 text-purple-600 mb-1">
                  <Activity className="w-4 h-4" />
                  <span className="text-xs font-medium">{t('team.activities')}</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{memberStats.activities}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-center gap-2 text-amber-600 mb-1">
                  <DollarSign className="w-4 h-4" />
                  <span className="text-xs font-medium">{t('team.revenue')}</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{formatCurrency(memberStats.revenue)}</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex items-center gap-2 text-rose-600 mb-1">
                  <Trophy className="w-4 h-4" />
                  <span className="text-xs font-medium">{t('team.objectives')}</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{memberStats.objectives}</p>
              </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 lg:col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-indigo-500" />
                  <h3 className="text-sm font-semibold text-slate-800">{t('team.comparison_title')}</h3>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
                    <Bar dataKey="leads" name={t('team.leads')} fill="#6366f1" radius={[4, 4, 0, 0]} barSize={24} />
                    <Bar dataKey="converts" name={t('team.converted')} fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-4 h-4 text-purple-500" />
                  <h3 className="text-sm font-semibold text-slate-800">{t('team.activities_by_type')}</h3>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={activityData.length ? activityData : [{ name: t('common.none'), value: 1, color: "#e2e8f0" }]}
                      cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}
                      dataKey="value"
                    >
                      {(activityData.length ? activityData : [{ name: t('common.none'), value: 1, color: "#e2e8f0" }]).map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
                  </PieChart>
                </ResponsiveContainer>
                {activityData.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-4 mt-2">
                    {activityData.map((entry) => (
                      <div key={entry.name} className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                        {entry.name} ({entry.value})
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Charts Row 2 */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-slate-800">{t('team.revenue_per_member')}</h3>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? (v / 1000) + "k" : v} />
                  <Tooltip formatter={(val) => formatCurrency(val)} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
                  <Area type="monotone" dataKey="revenu" name={t('team.revenue')} stroke="#f59e0b" strokeWidth={2} fill="url(#revenueGradient)" dot={{ r: 4, fill: "#f59e0b", stroke: "#fff", strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-3 px-4 py-2 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-indigo-200 w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={t('team.search_placeholder')}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="w-full text-sm text-slate-700 placeholder:text-slate-400 bg-transparent outline-none"
                />
              </div>
              <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md transition-all ${viewMode === "grid" ? "bg-white shadow-sm text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}>
                  <Grid className="w-4 h-4" />
                </button>
                <button onClick={() => setViewMode("table")} className={`p-1.5 rounded-md transition-all ${viewMode === "table" ? "bg-white shadow-sm text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}>
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Filter className="w-4 h-4 text-slate-400" />
              <span>{t('team.sort_by')}</span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-indigo-200">
                <option value="name">{t('team.name')}</option>
                <option value="leads">{t('team.leads')}</option>
                <option value="converted">{t('team.converted')}</option>
                <option value="revenue">{t('team.revenue')}</option>
                <option value="activities">{t('team.activities')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Members */}
        {filteredMembers.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">
              {searchText ? t('team.no_members_search') : t('team.no_members')}
            </p>
            <p className="text-sm text-slate-400 mt-1">
              {searchText ? t('team.try_another') : t('team.no_members_desc')}
            </p>
          </div>
        ) : viewMode === "table" ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('team.member')}</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('team.leads')}</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('team.converted')}</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('team.activities')}</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('team.revenue')}</th>
                  <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('common.action')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <MemberCard key={member.id} member={member} onClick={(id) => navigate(`/team-member/${id}`)} compact t={t} formatCurrency={formatCurrency} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredMembers.map((member) => (
              <MemberCard key={member.id} member={member} onClick={(id) => navigate(`/team-member/${id}`)} t={t} formatCurrency={formatCurrency} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
