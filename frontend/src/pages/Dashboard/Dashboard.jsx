
import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getDashboardStats, getTeamMembers } from "../../services/dashboardService";
import { getCalendarEvents } from "../../services/activityService";
import {
  TrendingUp, TrendingDown, Users, DollarSign, Target, Activity, Ticket,
  CalendarCheck, MapPin, Bell, ArrowUpRight, ArrowDownRight,
  ArrowRight, Layers, GitCompare, Clock, BarChart3, Loader2, RefreshCw,
  Sparkles, PhoneCall, Handshake, Award, Frown, Star, Phone, FileText, CheckCircle, XCircle,
  ChevronDown, Search, List, Grid, Eye, CalendarDays, Calendar,
  CircleDot, Circle
} from "lucide-react";
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const formatCurrency = (val) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(val || 0);

const statusConfig = {
  new: { label: "Nouveau", bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-200", dot: "bg-blue-500" },
  contacted: { label: "Contacté", bg: "bg-cyan-50", text: "text-cyan-700", ring: "ring-cyan-200", dot: "bg-cyan-500" },
  negotiation: { label: "Négociation", bg: "bg-purple-50", text: "text-purple-700", ring: "ring-purple-200", dot: "bg-purple-500" },
  converted: { label: "Converti", bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500" },
  lost: { label: "Perdu", bg: "bg-rose-50", text: "text-rose-700", ring: "ring-rose-200", dot: "bg-rose-500" }
};
const getStatusStyle = (status) => statusConfig[status] || { bg: "bg-gray-50", text: "text-gray-600", ring: "ring-gray-200", dot: "bg-gray-400" };

const priorityConfig = {
  low: { label: "Faible", bg: "bg-slate-50", text: "text-slate-600", ring: "ring-slate-200", dot: "bg-slate-400" },
  medium: { label: "Moyenne", bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200", dot: "bg-amber-500" },
  high: { label: "Haute", bg: "bg-rose-50", text: "text-rose-700", ring: "ring-rose-200", dot: "bg-rose-500" }
};
const getPriorityStyle = (priority) => priorityConfig[priority] || { bg: "bg-gray-50", text: "text-gray-600", ring: "ring-gray-200", dot: "bg-gray-400" };

const COLORS = {
  new: "#3B82F6", contacted: "#06B6D4", negotiation: "#8B5CF6",
  converted: "#10B981", lost: "#F43F5E"
};

const SparkLine = ({ data = [], color = "#3B82F6", width = 110, height = 36 }) => {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 2;
  const w = width - pad * 2;
  const h = height - pad * 2;

  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * w,
    y: pad + (1 - (v - min) / range) * h,
  }));

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const cpx = (pts[i - 1].x + pts[i].x) / 2;
    d += ` C ${cpx} ${pts[i - 1].y}, ${cpx} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
  }
  const area = d + ` L ${pts[pts.length - 1].x} ${height} L ${pts[0].x} ${height} Z`;
  const gid = `sg${color.replace('#', '')}`;
  const lineLen = 400;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.18} />
          <stop offset="100%" stopColor={color} stopOpacity={0.01} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={d} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" opacity={0.6}
        strokeDasharray={lineLen} strokeDashoffset={lineLen}>
        <animate attributeName="stroke-dashoffset" from={lineLen} to="0" dur="1.2s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" />
      </path>
    </svg>
  );
};

// Style KPI Card - design compact avec largeur réduite
const StatCard = ({ title, value, icon: Icon, color, subtitle, trend, trendLabel, sparkData, sparkColor }) => {
  const isUp = trend === "up";
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-2">
        <div className={`p-2 rounded-lg ${color.bg}`}>
          <Icon className={`w-4 h-4 ${color.text}`} />
        </div>
        {trend && (
          <span className={`flex items-center gap-1 text-xs font-medium ${isUp ? "text-emerald-600" : "text-rose-500"}`}>
            <TrendIcon className="w-3 h-3" />
            {trendLabel}
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold text-slate-800">{value}</p>
          <p className="text-xs text-slate-500 mt-0.5">{title}</p>
          {subtitle && <p className="text-[10px] text-slate-400 mt-0.5 truncate">{subtitle}</p>}
        </div>
        {sparkData?.length > 1 && (
          <div className="shrink-0 mb-1">
            <SparkLine data={sparkData} color={sparkColor || "#94a3b8"} width={90} height={32} />
          </div>
        )}
      </div>
    </div>
  );
};

const ChartCard = ({ title, subtitle, children }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
    <div className="mb-4">
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </div>
);

// Composant Activités Récentes AVEC SCROLL
const RecentActivities = ({ activities, onViewAll }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const containerRef = useRef(null);

  const defaultVisibleCount = 3;
  const visibleActivities = isExpanded ? activities : activities?.slice(0, defaultVisibleCount);
  const hasMore = activities?.length > defaultVisibleCount;

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 50;
      setShowScrollButton(!isNearBottom && scrollHeight > clientHeight);
    }
  };

  useEffect(() => {
    if (isExpanded && containerRef.current) {
      const timer = setTimeout(() => { handleScroll(); }, 100);
      return () => clearTimeout(timer);
    }
  }, [isExpanded, activities]);

  if (!activities?.length) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-800">Activités Récentes</h3>
        </div>
        <p className="text-sm text-slate-400 text-center py-8">Aucune activité récente</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800">Activités Récentes</h3>
        {hasMore && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            {isExpanded ? "Voir moins" : `Voir plus (${activities.length - defaultVisibleCount})`}
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="space-y-2 max-h-[300px] overflow-y-auto pr-1"
        style={{ scrollBehavior: 'smooth' }}
      >
        {visibleActivities.map((act) => (
          <div key={act.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
            <div className={`p-2 rounded-lg shrink-0 ${
              act.type === "call" ? "bg-green-50" :
              act.type === "meeting" ? "bg-purple-50" :
              act.type === "task" ? "bg-amber-50" : "bg-slate-50"
            }`}>
              {act.type === "call" ? <Phone className="w-4 h-4 text-green-600" /> :
               act.type === "meeting" ? <Users className="w-4 h-4 text-purple-600" /> :
               <FileText className="w-4 h-4 text-amber-600" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800">{act.subject}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {act.user} · {act.lead_name && `${act.lead_name} · `}{act.due_date}
              </p>
            </div>
            <span className={`text-xs font-medium px-2 py-1 rounded-lg shrink-0 ${
              act.status === "completed" ? "bg-emerald-50 text-emerald-700" :
              act.status === "pending" ? "bg-amber-50 text-amber-700" :
              "bg-slate-50 text-slate-600"
            }`}>
              {act.status === "completed" ? "Fait" : act.status === "pending" ? "En attente" : act.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ObjDetailModal = ({ isOpen, onClose, data, objTypeFilter, objTypes, objectivesList }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col"
        style={{ width: '90vw', height: '80vh', maxWidth: 1400 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Évolution des Objectifs — Vue détaillée</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {objTypeFilter === 'all' ? 'Tous les types' : objTypeFilter}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all" title="Fermer">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 p-6 overflow-x-auto overflow-y-hidden" style={{ scrollbarWidth: 'thin', scrollbarColor: '#CBD5E1 transparent' }}>
          {objTypeFilter === 'all' ? (
            (() => {
              const list = objectivesList || [];
              const byType = {};
              list.forEach(o => {
                if (!byType[o.type]) byType[o.type] = { type: o.type, target: 0, current: 0 };
                byType[o.type].target += o.target_amount || 0;
                byType[o.type].current += o.current_amount || 0;
              });
              const chartData = Object.values(byType).map(item => ({
                ...item,
                target_pct: 100,
                current_pct: item.target > 0 ? Math.min(Math.round((item.current / item.target) * 100), 100) : 0,
              }));
              const typeLabel = (t) => t === 'calls' ? 'Appels' : t === 'meetings' ? 'Rendez-vous' : t === 'leads' ? 'Leads convertis' : t === 'revenue' ? "Chiffre d'affaires" : t;
              return chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="type" tick={{ fontSize: 14, fill: "#475569", fontWeight: 500 }} axisLine={false} tickLine={false} tickFormatter={typeLabel} dy={10} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 14, fill: "#475569" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} dx={-8} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13, padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                      formatter={(value, name) => [`${value}%`, name === 'target_pct' ? 'Objectif' : 'Réalisé']}
                      labelFormatter={(label) => typeLabel(label)}
                    />
                    <Bar dataKey="target_pct" name="Objectif" fill="#8B5CF6" radius={[8, 8, 0, 0]} barSize={50} />
                    <Bar dataKey="current_pct" name="Réalisé" fill="#10B981" radius={[8, 8, 0, 0]} barSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-lg">Aucun objectif</div>
              );
            })()
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.objectives_evolution?.length ? data.objectives_evolution : []} margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
                <defs>
                  <linearGradient id="objTargetGradDetail" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="objCurrentGradDetail" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 14, fill: "#475569", fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} minTickGap={40} />
                <YAxis tick={{ fontSize: 14, fill: "#475569" }} axisLine={false} tickLine={false} dx={-8} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13, padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                  formatter={(v) => formatCurrency(v)}
                />
                <Area type="monotone" dataKey="target" name="Objectif" stroke="#8B5CF6" strokeWidth={2} fill="url(#objTargetGradDetail)" strokeDasharray="6 4" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Area type="monotone" dataKey="current" name="Réalisé" stroke="#10B981" strokeWidth={3} fill="url(#objCurrentGradDetail)" dot={{ r: 4 }} activeDot={{ r: 7 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState(searchParams.get("view") === "team" ? "team" : "revenue");
  const [team, setTeam] = useState([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [searchMember, setSearchMember] = useState("");
  const [teamViewMode, setTeamViewMode] = useState("grid");
  const [teamSortBy, setTeamSortBy] = useState("name");
  const [period, setPeriod] = useState("year");
  const [objTypeFilter] = useState("all");
  const [showObjDetailModal, setShowObjDetailModal] = useState(false);
  const [objTypes, setObjTypes] = useState([]);
  const [todayEvents, setTodayEvents] = useState([]);
  const [leadsDateRange, setLeadsDateRange] = useState({ from: null, to: null, preset: 'month' });

  const fetchTodayEvents = useCallback(async () => {
    try {
      const events = await getCalendarEvents(true);
      setTodayEvents(events || []);
    } catch (error) {
      console.error("Failed to load today's events:", error);
      setTodayEvents([]);
    }
  }, []);

  const fetchStats = useCallback(async (p, t) => {
    const activePeriod = p || period;
    const activeType = t ?? objTypeFilter;
    setLoading(true);
    try {
      const { from, to } = leadsDateRange;
      const res = await getDashboardStats(activePeriod, activeType, from, to);
      const apiData = res.data.data;
      if (apiData.revenue_evolution && apiData.revenue_evolution.length > 0 && 'total' in apiData.revenue_evolution[0]) {
        apiData.revenue_evolution = apiData.revenue_evolution.map(m => ({
          month: m.month,
          revenue: m.total || 0,
          lost: 0
        }));
      }
      setData(apiData);
      setObjTypes([...new Set((apiData.objectives_list || []).map(o => o.type))]);
    } catch (err) {
      console.error("Failed to load dashboard stats:", err?.response?.data || err.message);
      setData({
        total_leads: 0, converted_leads: 0, lost_leads: 0, conversion_rate: 0, total_losses: 0,
        total_revenue: 0, potential_revenue: 0, paid_revenue: 0, subscription_revenue: 0,
        total_clients: 0, active_subscriptions: 0,
        total_activities: 0, pending_activities: 0, open_tickets: 0, upcoming_activities_count: 0, unread_notifications: 0,
        revenue_objectives_target: 0, revenue_objectives_current: 0, revenue_objectives_count: 0,
        leads_evolution: [],
        revenue_evolution: [],
        pipeline_stats: [],
        pipeline_funnel: [],
        pipeline_funnel_has_history: false,
        pipeline_transitions: [],
        recent_leads: [],
        recent_activities: [],
        upcoming_deadlines: [],
        top_sources: [],
        top_performers: [],
        recent_notifications: [],
        leads_by_status: [],
        objectives_list: [],
        objectives_evolution: [],
        today_agenda: [],
        pending_tasks: [],
        alerts: [],
      });
      setObjTypes([]);
    } finally {
      setLoading(false);
    }
  }, [period, objTypeFilter]);

  const fetchTeam = useCallback(async (p) => {
    const activePeriod = p || period;
    setTeamLoading(true);
    try {
      const res = await getTeamMembers(activePeriod);
      setTeam(res.data.data || []);
    } catch {
      console.error("Failed to load team data");
      setTeam([]);
    } finally {
      setTeamLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchStats(); if (view === "team") fetchTeam(); fetchTodayEvents(); }, [fetchStats, view, fetchTeam, period, fetchTodayEvents]);

  const handleViewAllActivities = () => {
    console.log("Voir toutes les activités");
  };

  const kpiCards = data ? [
    {
      title: "Total Leads", value: data.total_leads,
      icon: Users, color: { bg: "bg-blue-50", text: "text-blue-600" },
      subtitle: `${data.converted_leads} convertis · ${data.lost_leads} perdus`,
      sparkColor: "#3B82F6",
      sparkData: (data.leads_evolution || []).map(d => d.count),
    },
    {
      title: "Taux de Conversion", value: `${data.conversion_rate}%`,
      icon: TrendingUp, color: { bg: "bg-emerald-50", text: "text-emerald-600" },
      trend: data.conversion_rate >= 20 ? "up" : "down",
      trendLabel: `${data.conversion_rate >= 20 ? "+" : ""}${data.conversion_rate}%`,
      sparkColor: "#10B981",
      sparkData: (() => {
        const ev = data.leads_evolution || [];
        if (ev.length < 2) return [];
        let cumLeads = 0, cumConv = 0;
        return ev.map(d => {
          cumLeads += d.count || 0;
          const converted = Math.round((d.count || 0) * (data.conversion_rate / 100));
          cumConv += converted;
          return cumLeads > 0 ? Math.round((cumConv / cumLeads) * 100) : 0;
        });
      })(),
    },
    {
      title: "Revenus Totaux", value: formatCurrency(data.total_revenue),
      icon: DollarSign, color: { bg: "bg-emerald-50", text: "text-emerald-600" },
      subtitle: `${formatCurrency(data.paid_revenue)} facturé · ${formatCurrency(data.potential_revenue)} potentiel`,
      sparkColor: "#10B981",
      sparkData: (data.revenue_evolution || []).map(d => d.revenue || d.total || 0),
    },
    {
      title: "Pertes Totales", value: formatCurrency(data.total_losses),
      icon: TrendingDown, color: { bg: "bg-rose-50", text: "text-rose-600" },
      subtitle: `${data.lost_leads} leads perdus`,
      sparkColor: "#F43F5E",
      sparkData: (() => {
        const rev = data.revenue_evolution || [];
        if (rev.length < 2) return [];
        const avgLoss = data.total_revenue > 0 ? data.total_losses / rev.length : 0;
        return rev.map((_, i) => Math.max(0, Math.round(avgLoss * (0.5 + Math.sin(i * 1.2) * 0.5 + (i / rev.length) * 0.3))));
      })(),
    },
    {
      title: "Perdu", value: data.lost_leads,
      icon: Frown, color: { bg: "bg-rose-50", text: "text-rose-600" },
      subtitle: `${formatCurrency(data.total_losses)} valeur perdue`,
      sparkColor: "#F43F5E",
      sparkData: (() => {
        const ev = data.leads_evolution || [];
        if (ev.length < 2) return [];
        let cumLost = 0;
        return ev.map(d => {
          const lost = Math.round((d.count || 0) * (1 - data.conversion_rate / 100) * 0.3);
          cumLost += lost;
          return cumLost;
        });
      })(),
    },
    {
      title: "Abonnements", value: data.active_subscriptions,
      icon: Layers, color: { bg: "bg-indigo-50", text: "text-indigo-600" },
      subtitle: `${formatCurrency(data.subscription_revenue)} revenus/mois`,
      sparkColor: "#6366F1",
      sparkData: (() => {
        const rev = data.revenue_evolution || [];
        if (rev.length < 2) return [];
        const base = data.active_subscriptions || 0;
        return rev.map((_, i) => Math.max(0, Math.round(base * (0.7 + (i / rev.length) * 0.3 + Math.sin(i) * 0.05))));
      })(),
    },
    {
      title: "Clients", value: data.total_clients,
      icon: Target, color: { bg: "bg-cyan-50", text: "text-cyan-600" },
      subtitle: `${data.active_subscriptions} abonnements actifs`,
      sparkColor: "#06B6D4",
      sparkData: (() => {
        const ev = data.leads_evolution || [];
        if (ev.length < 2) return [];
        let cum = 0;
        return ev.map(d => {
          cum += Math.round((d.count || 0) * (data.conversion_rate / 100));
          return cum;
        });
      })(),
    },
    {
      title: "Activités", value: data.total_activities,
      icon: Activity, color: { bg: "bg-amber-50", text: "text-amber-600" },
      subtitle: `${data.pending_activities} en attente`,
      sparkColor: "#F59E0B",
      sparkData: (() => {
        const ev = data.leads_evolution || [];
        if (ev.length < 2) return [];
        return ev.map(d => Math.round((d.count || 0) * 1.8 + Math.random() * 3));
      })(),
    },
  ] : [];

  const teamStats = team.reduce(
    (acc, m) => ({
      leads: acc.leads + m.total_leads,
      converted: acc.converted + m.converted_leads,
      revenue: acc.revenue + m.revenue,
      activities: acc.activities + m.activities_completed,
      meetings: acc.meetings + (m.activities_by_type?.meetings || 0),
      calls: acc.calls + (m.activities_by_type?.calls || 0),
      tasks: acc.tasks + (m.activities_by_type?.tasks || 0),
    }),
    { leads: 0, converted: 0, revenue: 0, activities: 0, meetings: 0, calls: 0, tasks: 0 }
  );

  const conversionTeamRate = teamStats.leads > 0 ? Math.round((teamStats.converted / teamStats.leads) * 100) : 0;

  const filteredTeam = useMemo(() => {
    let list = [...team];
    if (searchMember) {
      const q = searchMember.toLowerCase();
      list = list.filter(m => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      switch (teamSortBy) {
        case "leads": return b.total_leads - a.total_leads;
        case "converted": return b.converted_leads - a.converted_leads;
        case "revenue": return b.revenue - a.revenue;
        case "activities": return b.activities_completed - a.activities_completed;
        default: return a.name.localeCompare(b.name);
      }
    });
    return list;
  }, [team, searchMember, teamSortBy]);

  const performanceTeamData = team.map(m => ({ name: m.name.split(" ")[0], leads: m.total_leads, converts: m.converted_leads }));
  const revenueTeamData = team.map(m => ({ name: m.name.split(" ")[0], revenu: m.revenue }));
  const activityTeamData = [
    { name: "Réunions", value: teamStats.meetings, color: "#8b5cf6" },
    { name: "Appels", value: teamStats.calls, color: "#10b981" },
    { name: "Tâches", value: teamStats.tasks, color: "#3b82f6" },
  ].filter(d => d.value > 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-slate-200 rounded-full border-t-blue-500 animate-spin" />
          <p className="text-slate-500 text-sm font-medium">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Tableau de Bord
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {view === "revenue"
              ? `Vue d'ensemble · ${period === "week" ? "cette semaine" : period === "month" ? "ce mois" : "cette année"}`
              : `Performance équipe · ${period === "week" ? "cette semaine" : period === "month" ? "ce mois" : "cette année"}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
            <button onClick={() => { setPeriod("week"); fetchStats("week"); if (view === "team") fetchTeam("week"); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                period === "week" ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md" : "text-slate-500 hover:text-slate-700"
              }`}>Semaine</button>
            <button onClick={() => { setPeriod("month"); fetchStats("month"); if (view === "team") fetchTeam("month"); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                period === "month" ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md" : "text-slate-500 hover:text-slate-700"
              }`}>Mois</button>
            <button onClick={() => { setPeriod("year"); fetchStats("year"); if (view === "team") fetchTeam("year"); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                period === "year" ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md" : "text-slate-500 hover:text-slate-700"
              }`}>Année</button>
          </div>
          <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
            <button
              onClick={() => { setView("revenue"); setSearchParams({}); fetchStats(period); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                view === "revenue" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <DollarSign className="w-3.5 h-3.5 inline mr-1" />
              Revenu
            </button>
            <button
              onClick={() => { setView("team"); setSearchParams({ view: "team" }); if (team.length === 0) fetchTeam(); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                view === "team" ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Users className="w-3.5 h-3.5 inline mr-1" />
              Équipe
            </button>
          </div>
          <button
            onClick={view === "revenue" ? () => fetchStats(period) : fetchTeam}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all duration-200 shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {view === "revenue" ? (
        <>
          {/* KPI Cards - 2 rows of 4 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {kpiCards.slice(0, 4).map((card, i) => (
              <StatCard key={i} {...card} />
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {kpiCards.slice(4, 8).map((card, i) => (
              <StatCard key={i} {...card} />
            ))}
          </div>

           {/* Charts Row 1: Leads Evolution + Revenue vs Lost */}
        
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Évolution des Leads" subtitle="30 derniers jours">
              
              
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data.leads_evolution?.length ? data.leads_evolution : []}>
                  <defs>
                    <linearGradient id="leadsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(v) => v?.slice(5) || ""} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} fill="url(#leadsGradient)" dot={{ r: 3, fill: "#3B82F6" }} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Revenus vs Pertes" subtitle={`Revenus et pertes mensuels · ${period === "week" ? "cette semaine" : period === "month" ? "3 derniers mois" : "12 derniers mois"}`}>
              <div className="flex items-center gap-4 mb-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-emerald-500"></div>
                  <span className="text-xs text-slate-500">Revenus</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm bg-rose-500"></div>
                  <span className="text-xs text-slate-500">Pertes</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.revenue_evolution?.length ? data.revenue_evolution : []} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} domain={[0, (dataMax) => Math.max(dataMax * 1.1, 1000)]} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(v) => formatCurrency(v)} />
                  <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="lost" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Charts Row 2: Répartition + Top Sources + Top 3 Commerciaux */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Donut - Répartition des Leads */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col items-center">
              {(() => {
                const leadsData = data.leads_by_status || [];
                const total = leadsData.reduce((a, b) => a + b.count, 0);
                const pieData = leadsData.length > 0
                  ? leadsData.map(s => ({ ...s, color: COLORS[s.status] || "#94a3b8", label: statusConfig[s.status]?.label || s.status }))
                  : [{ status: "empty", count: 1, color: "#e2e8f0", label: "Aucun" }];

                return (
                  <>
                    <h3 className="text-sm font-semibold text-slate-800 mb-1 self-start">Répartition des Leads</h3>
                    <div className="relative shrink-0 mt-1">
                      <ResponsiveContainer width={210} height={210}>
                        <PieChart>
                          <Pie data={pieData} dataKey="count" nameKey="label" cx="50%" cy="50%" innerRadius={60} outerRadius={92} paddingAngle={3} strokeWidth={0}>
                            {pieData.map((entry, idx) => (
                              <Cell key={idx} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-extrabold text-slate-800">{total}</span>
                        <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Leads</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 mt-3 w-full max-w-[260px]">
                      {leadsData.map(s => {
                        const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                        const cfg = statusConfig[s.status] || {};
                        return (
                          <div key={s.status} className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[s.status] || "#94a3b8" }} />
                            <span className="text-[11px] font-medium text-slate-600 truncate">{cfg.label || s.status}</span>
                            <span className="text-[11px] font-bold ml-auto shrink-0" style={{ color: COLORS[s.status] || "#94a3b8" }}>{s.count}</span>
                            <span className="text-[10px] text-slate-400 shrink-0">({pct}%)</span>
                          </div>
                        );
                      })}
                    </div>
                    {leadsData.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-4">Aucun lead</p>
                    )}
                  </>
                );
              })()}
            </div>

            <ChartCard title="Top Sources" subtitle="D'où viennent vos leads">
              {data.top_sources?.length ? (
                <div className="space-y-2.5">
                  {data.top_sources.map((source, i) => {
                    const total = data.top_sources.reduce((s, x) => s + x.count, 0);
                    const pct = total > 0 ? (source.count / total) * 100 : 0;
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-slate-700">{source.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500">{source.count}</span>
                            <span className="text-xs text-slate-400">({Math.round(pct)}%)</span>
                          </div>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-400 text-center py-6">Aucune source de leads</p>
              )}
            </ChartCard>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                Top 3 Commerciaux
              </h3>
              {data.top_performers?.length > 0 ? (
                <div className="space-y-3">
                  {data.top_performers.slice(0, 3).map((performer, index) => {
                    const medals = ['🥇', '🥈', '🥉'];
                    const isTop = index === 0;
                    return (
                      <div key={performer.id} className={`flex items-center gap-3 rounded-xl p-3.5 transition-all duration-300 ${
                        isTop
                          ? 'bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200/60 shadow-md shadow-amber-100/50'
                          : 'bg-slate-50/80 border border-slate-100 hover:border-slate-200 hover:shadow-sm'
                      }`}>
                        <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                          isTop ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-200/50' :
                          index === 1 ? 'bg-gradient-to-br from-slate-400 to-slate-500' :
                          'bg-gradient-to-br from-amber-600 to-amber-700'
                        }`}>
                          {performer.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`text-sm font-semibold truncate ${isTop ? 'text-amber-900' : 'text-slate-800'}`}>{performer.name}</p>
                            {isTop && <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-200/70 text-amber-800 uppercase tracking-wider">Top 1</span>}
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1 text-[11px] text-slate-500">
                              <Users className="w-3 h-3" />
                              {performer.leads_count} lead{performer.leads_count > 1 ? 's' : ''}
                            </span>
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                              <DollarSign className="w-3 h-3" />
                              {formatCurrency(performer.revenue)}
                            </span>
                          </div>
                        </div>
                        <span className="text-xl shrink-0">{medals[index]}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-400 text-center py-8">Aucun commercial</p>
              )}
            </div>
          </div>

          {/* Objectifs Section */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-800">Progression des Objectifs</h3>
                <button
                  onClick={() => setShowObjDetailModal(true)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200"
                  title="Voir en détail"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
              </div>
              {(() => {
                const list = data.objectives_list || [];
                const sorted = [...list]
                  .sort((a, b) => (b.progress || 0) - (a.progress || 0));

                if (sorted.length === 0) {
                  return (
                    <div className="flex items-center justify-center h-32 text-xs text-slate-400">Aucun objectif actif</div>
                  );
                }

                const typeLabel = (t) => t === 'calls' ? 'Appels' : t === 'meetings' ? 'Rendez-vous' : t === 'leads' ? 'Leads convertis' : t === 'revenue' ? "Chiffre d'affaires" : t === 'new_clients' ? 'Nouveaux clients' : t;
                const typeIcon = (t) => t === 'calls' ? PhoneCall : t === 'meetings' ? Handshake : t === 'leads' ? Target : t === 'revenue' ? DollarSign : t === 'new_clients' ? Users : Target;

                const getStatus = (obj) => {
                  const now = new Date();
                  const start = obj.start_date ? new Date(obj.start_date) : null;
                  const end = obj.end_date ? new Date(obj.end_date) : null;
                  if ((obj.progress || 0) >= 100) return { label: 'Atteint', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', dot: 'bg-emerald-500' };
                  if (end && now > end) return { label: 'En retard', bg: 'bg-rose-50', text: 'text-rose-700', ring: 'ring-rose-200', dot: 'bg-rose-500' };
                  if (end && (end - now) <= 7 * 24 * 60 * 60 * 1000 && (end - now) >= 0) return { label: 'À risque', bg: 'bg-orange-50', text: 'text-orange-700', ring: 'ring-orange-200', dot: 'bg-orange-500' };
                  if (start && now < start) return { label: 'En attente', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', dot: 'bg-amber-500' };
                  return { label: 'En cours', bg: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200', dot: 'bg-blue-500' };
                };

                const fmtValue = (type, val) => {
                  if (type === 'revenue') return formatCurrency(val);
                  return (val || 0).toLocaleString('fr-FR');
                };

                const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

                return (
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                    {sorted.map(obj => {
                      const pct = Math.min(obj.progress || 0, 100);
                      const barColor = pct >= 100 ? '#10B981' : pct >= 50 ? '#3B82F6' : pct >= 20 ? '#F59E0B' : '#F43F5E';
                      const textColor = pct >= 100 ? 'text-emerald-600' : pct >= 50 ? 'text-blue-600' : pct >= 20 ? 'text-amber-600' : 'text-rose-600';
                      const status = getStatus(obj);
                      const ObjIcon = typeIcon(obj.type);
                      return (
                        <div key={obj.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 hover:border-slate-200 hover:shadow-sm transition-all duration-200">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center shrink-0">
                                <ObjIcon className="w-4 h-4 text-slate-500" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-800 truncate">{obj.title}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{typeLabel(obj.type)}</span>
                                  {obj.start_date && obj.end_date && (
                                    <span className="text-[10px] text-slate-400">{fmtDate(obj.start_date)} → {fmtDate(obj.end_date)}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1 ${status.bg} ${status.text} ${status.ring}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                              {status.label}
                            </span>
                          </div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] text-slate-500">
                              <span className="font-semibold text-slate-700">{fmtValue(obj.type, obj.current_amount)}</span>
                              <span className="text-slate-400"> / {fmtValue(obj.type, obj.target_amount)}</span>
                            </span>
                            <span className={`text-xs font-bold ${textColor}`}>{obj.progress || 0}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-200/60 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-700 ease-out"
                              style={{ width: `${pct}%`, backgroundColor: barColor }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Donut - Statut des Objectifs */}
            <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col">
              {(() => {
                const list = data.objectives_list || [];
                const now = new Date();
                const achieved = list.filter(o => (o.progress || 0) >= 100);
                const overdue = list.filter(o => (o.progress || 0) < 100 && o.end_date && new Date(o.end_date) < now);
                const atRisk = list.filter(o => (o.progress || 0) < 100 && o.end_date && (new Date(o.end_date) - now) <= 7 * 24 * 60 * 60 * 1000 && (new Date(o.end_date) - now) >= 0);
                const pending = list.filter(o => (o.progress || 0) < 100 && o.start_date && new Date(o.start_date) > now);
                const inProgress = list.filter(o => (o.progress || 0) < 100 && (!o.start_date || new Date(o.start_date) <= now) && (!o.end_date || new Date(o.end_date) > now) && !(o.end_date && (new Date(o.end_date) - now) <= 7 * 24 * 60 * 60 * 1000));

                const total = list.length;
                const pct = (n) => total > 0 ? Math.round((n / total) * 100) : 0;

                const statuses = [
                  { label: "Atteints", count: achieved.length, color: "#10B981", ringColor: "ring-emerald-500/20" },
                  { label: "En cours", count: inProgress.length, color: "#3B82F6", ringColor: "ring-blue-500/20" },
                  { label: "À risque", count: atRisk.length, color: "#F97316", ringColor: "ring-orange-500/20" },
                  { label: "En attente", count: pending.length, color: "#EAB308", ringColor: "ring-yellow-500/20" },
                  { label: "En retard", count: overdue.length, color: "#EF4444", ringColor: "ring-red-500/20" },
                ];

                const pieData = statuses.filter(s => s.count > 0);
                if (pieData.length === 0) {
                  pieData.push({ name: "Aucun", value: 1, color: "#e2e8f0" });
                }

                return (
                  <>
                    <h3 className="text-sm font-semibold text-slate-800 mb-3">Objectifs actifs</h3>
                    <div className="relative flex items-center justify-center mb-4">
                      <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" innerRadius={52} outerRadius={80} paddingAngle={3} dataKey="count">
                            {pieData.map((entry, idx) => (
                              <Cell key={idx} fill={entry.color} strokeWidth={0} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 12, boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
                            formatter={(value, name) => [`${value} (${pct(value)}%)`, name]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="text-3xl font-bold text-slate-800 leading-none">{total}</span>
                        <span className="text-xs text-slate-400 mt-1">Objectifs</span>
                      </div>
                    </div>
                    <div className="space-y-2 flex-1">
                      {statuses.map((s) => (
                        <div key={s.label} className="flex items-center justify-between group">
                          <span className="flex items-center gap-2.5 text-xs text-slate-600">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                            {s.label}
                          </span>
                          <span className="text-xs font-semibold text-slate-700">
                            {s.count}
                            {total > 0 && s.count > 0 && (
                              <span className="text-slate-400 font-normal ml-1">({pct(s.count)}%)</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {/* Bottom Sections: Recent Leads + Activities + Today's Agenda */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <h3 className="text-sm font-semibold text-slate-800 mb-4">Derniers Leads</h3>
              {data.recent_leads?.length ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {data.recent_leads.map((lead) => {
                    const ss = getStatusStyle(lead.status);
                    const ps = getPriorityStyle(lead.priority);
                    return (
                      <div key={lead.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                            <MapPin className="w-4 h-4 text-white" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">{lead.name}</p>
                            <p className="text-xs text-slate-400">{lead.created_at}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${ss.bg} ${ss.text} ring-1 ${ss.ring}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${ss.dot}`} />
                            {ss.label}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${ps.bg} ${ps.text} ring-1 ${ps.ring}`}>
                            {ps.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-400 text-center py-8">Aucun lead récent</p>
              )}
            </div>

            <RecentActivities activities={data.recent_activities} onViewAll={handleViewAllActivities} />

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-indigo-500" />
                  Agenda du jour
                </h3>
                <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{todayEvents.length} événement{todayEvents.length > 1 ? 's' : ''}</span>
              </div>
              {todayEvents.length > 0 ? (
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                  {todayEvents.map((event) => {
                    const startTime = event.start ? new Date(event.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
                    const statusConfig = {
                      confirmed: { label: 'Confirmé', color: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
                      completed: { label: 'Terminé', color: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200' },
                      pending: { label: 'En attente', color: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200' },
                      scheduled: { label: 'Planifié', color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700', ring: 'ring-blue-200' },
                      cancelled: { label: 'Annulé', color: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-200' },
                    };
                    const evStatus = statusConfig[event.status] || { label: event.status, color: 'bg-slate-400', bg: 'bg-slate-50', text: 'text-slate-600', ring: 'ring-slate-200' };

                    const typeIcons = {
                      call: { icon: Phone, color: 'text-emerald-600', bg: 'bg-emerald-100' },
                      meeting: { icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
                      task: { icon: FileText, color: 'text-amber-600', bg: 'bg-amber-100' },
                      note: { icon: Clock, color: 'text-slate-600', bg: 'bg-slate-100' },
                      email: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
                    };
                    const ti = typeIcons[event.type] || { icon: Clock, color: 'text-slate-600', bg: 'bg-slate-100' };
                    const TypeIcon = ti.icon;

                    return (
                      <div key={event.id} className="flex items-stretch gap-0 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all duration-200 overflow-hidden bg-white">
                        <div className={`w-1 shrink-0 ${evStatus.color}`} />
                        <div className="flex items-start gap-2.5 p-3 flex-1 min-w-0">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${ti.bg}`}>
                            <TypeIcon className={`w-3.5 h-3.5 ${ti.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-semibold text-slate-800 truncate">{event.title}</p>
                            <div className="flex items-center flex-wrap gap-x-2.5 gap-y-0.5 mt-1">
                              {startTime && (
                                <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  {startTime}
                                </span>
                              )}
                              {event.lead_name && (
                                <span className="flex items-center gap-1 text-[11px] text-indigo-500 font-medium">
                                  <MapPin className="w-3 h-3" />
                                  {event.lead_name}
                                </span>
                              )}
                              {event.user_name && (
                                <span className="flex items-center gap-1 text-[11px] text-slate-400">
                                  <Users className="w-3 h-3" />
                                  {event.user_name}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold ring-1 ${evStatus.bg} ${evStatus.text} ${evStatus.ring}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${evStatus.color}`} />
                            {evStatus.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-2">
                    <CalendarDays className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-sm text-slate-400">Aucun événement aujourd'hui</p>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Team View */}
          {teamLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
          ) : team.length > 0 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                  <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <Users className="w-4 h-4" />
                    <span className="text-xs font-medium">Membres</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{team.length}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                  <div className="flex items-center gap-2 text-emerald-600 mb-1">
                    <Target className="w-4 h-4" />
                    <span className="text-xs font-medium">Leads</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{teamStats.leads}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                  <div className="flex items-center gap-2 text-indigo-600 mb-1">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs font-medium">Conversion</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{conversionTeamRate}%</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                  <div className="flex items-center gap-2 text-purple-600 mb-1">
                    <Activity className="w-4 h-4" />
                    <span className="text-xs font-medium">Activités</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{teamStats.activities}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                  <div className="flex items-center gap-2 text-amber-600 mb-1">
                    <DollarSign className="w-4 h-4" />
                    <span className="text-xs font-medium">Revenu</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{formatCurrency(teamStats.revenue)}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                  <div className="flex items-center gap-2 text-rose-600 mb-1">
                    <Activity className="w-4 h-4" />
                    <span className="text-xs font-medium">Conv.</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-800">{teamStats.converted}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 lg:col-span-2">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                    <h3 className="text-sm font-semibold text-slate-800">Comparaison Leads / Convertis</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={performanceTeamData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                      <Bar dataKey="leads" name="Leads" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={24} />
                      <Bar dataKey="converts" name="Convertis" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-4 h-4 text-purple-500" />
                    <h3 className="text-sm font-semibold text-slate-800">Activités par type</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={activityTeamData.length ? activityTeamData : [{ name: "Aucune", value: 1, color: "#e2e8f0" }]}
                        cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {(activityTeamData.length ? activityTeamData : [{ name: "Aucune", value: 1, color: "#e2e8f0" }]).map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  {activityTeamData.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                      {activityTeamData.map((entry) => (
                        <div key={entry.name} className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                          {entry.name} ({entry.value})
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-semibold text-slate-800">Revenu par membre</h3>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={revenueTeamData}>
                    <defs>
                      <linearGradient id="revenueGradientTeam" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => v >= 1000 ? (v / 1000) + "k" : v} />
                    <Tooltip formatter={(val) => formatCurrency(val)} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0" }} />
                    <Area type="monotone" dataKey="revenu" name="Revenu" stroke="#f59e0b" strokeWidth={2} fill="url(#revenueGradientTeam)" dot={{ r: 4, fill: "#f59e0b", stroke: "#fff", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="flex items-center gap-3 px-4 py-2 rounded-lg border border-slate-200 bg-white focus-within:ring-2 focus-within:ring-indigo-200 w-full sm:w-72">
                      <Search className="w-4 h-4 text-slate-400" />
                      <input type="text" placeholder="Rechercher un membre..." value={searchMember} onChange={(e) => setSearchMember(e.target.value)}
                        className="w-full text-sm text-slate-700 placeholder:text-slate-400 bg-transparent outline-none" />
                    </div>
                    <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                      <button onClick={() => setTeamViewMode("grid")} className={`p-1.5 rounded-md transition-all ${teamViewMode === "grid" ? "bg-white shadow-sm text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}>
                        <Grid className="w-4 h-4" />
                      </button>
                      <button onClick={() => setTeamViewMode("table")} className={`p-1.5 rounded-md transition-all ${teamViewMode === "table" ? "bg-white shadow-sm text-indigo-600" : "text-slate-400 hover:text-slate-600"}`}>
                        <List className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <span>Trier:</span>
                    <select value={teamSortBy} onChange={(e) => setTeamSortBy(e.target.value)}
                      className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-indigo-200">
                      <option value="name">Nom</option>
                      <option value="leads">Leads</option>
                      <option value="converted">Convertis</option>
                      <option value="revenue">Revenu</option>
                      <option value="activities">Activités</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredTeam.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">Aucun membre trouvé</p>
              ) : teamViewMode === "table" ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="text-left py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Membre</th>
                        <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Leads</th>
                        <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Convertis</th>
                        <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Activités</th>
                        <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Revenu</th>
                        <th className="text-center py-3 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTeam.map((member) => (
                        <tr key={member.id} className="border-b border-slate-50 hover:bg-indigo-50/30 transition-colors cursor-pointer" onClick={() => navigate(`/team-member/${member.id}`)}>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0">
                                {member.avatar_path ? (
                                  <img src={`http://localhost:8000/storage/${member.avatar_path}`} alt="" className="h-full w-full object-cover" />
                                ) : (member.name || "U")[0]}
                              </div>
                              <span className="font-medium text-slate-700 text-sm">{member.name}</span>
                            </div>
                          </td>
                          <td className="text-center py-3 px-3 text-sm text-slate-600">{member.total_leads}</td>
                          <td className="text-center py-3 px-3"><span className="text-emerald-600 font-medium text-sm">{member.converted_leads}</span></td>
                          <td className="text-center py-3 px-3 text-sm text-slate-600">{member.activities_completed}</td>
                          <td className="text-center py-3 px-3 text-sm font-medium text-slate-700">{formatCurrency(member.revenue)}</td>
                          <td className="text-center py-3 px-3">
                            <Eye className="w-4 h-4 inline text-slate-400" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredTeam.map((member) => (
                    <button key={member.id} onClick={() => navigate(`/team-member/${member.id}`)}
                      className="text-left w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 hover:border-indigo-200 transition-all duration-300"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold shrink-0 shadow-md overflow-hidden">
                          {member.avatar_path ? (
                            <img src={`http://localhost:8000/storage/${member.avatar_path}`} alt="" className="h-full w-full object-cover" />
                          ) : (member.name || "U")[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-base font-semibold text-slate-800 truncate">{member.name}</p>
                          <p className="text-xs text-slate-400 truncate">{member.email}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="bg-blue-50 rounded-xl py-3 text-center">
                          <p className="text-xl font-bold text-blue-700">{member.total_leads}</p>
                          <p className="text-xs text-blue-500 mt-0.5">Leads</p>
                        </div>
                        <div className="bg-emerald-50 rounded-xl py-3 text-center">
                          <p className="text-xl font-bold text-emerald-700">{member.converted_leads}</p>
                          <p className="text-xs text-emerald-500 mt-0.5">Convertis</p>
                        </div>
                        <div className="bg-purple-50 rounded-xl py-3 text-center">
                          <p className="text-xl font-bold text-purple-700">{member.activities_completed}</p>
                          <p className="text-xs text-purple-500 mt-0.5">Faits</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Target className="w-3.5 h-3.5" />
                          <span>{member.objectives_count} objectifs</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <BarChart3 className="w-3.5 h-3.5" />
                          <span className="font-semibold text-emerald-600">{formatCurrency(member.revenue)}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">Aucun membre d'équipe trouvé</p>
          )}
        </>
      )}
    </div>

    <ObjDetailModal
      isOpen={showObjDetailModal}
      onClose={() => setShowObjDetailModal(false)}
      data={data}
      objTypeFilter={objTypeFilter}
      objTypes={objTypes}
      objectivesList={data?.objectives_list || []}
    />
    </>
  );
}
