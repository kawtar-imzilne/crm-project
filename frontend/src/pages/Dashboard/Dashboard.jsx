import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getDashboardStats, getTeamMembers } from "../../services/dashboardService";
import {
  TrendingUp, Users, DollarSign, Target, Activity, Ticket,
  CalendarCheck, MapPin, Bell, ArrowUpRight, ArrowDownRight,
  ArrowRight, Layers, GitCompare, Clock, BarChart3, Loader2, RefreshCw,
  Sparkles, PhoneCall, Handshake, Award, Frown, Star, Phone, FileText, CheckCircle, XCircle,
  ChevronDown, Search, List, Grid, Eye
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

const StatCard = ({ title, value, icon: Icon, color, subtitle, trend, trendLabel }) => {
  const isUp = trend === "up";
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${color.bg}`}>
          <Icon className={`w-5 h-5 ${color.text}`} />
        </div>
        {trend && (
          <span className={`flex items-center gap-1 text-xs font-medium ${isUp ? "text-emerald-600" : "text-rose-500"}`}>
            <TrendIcon className="w-3.5 h-3.5" />
            {trendLabel}
          </span>
        )}
      </div>
      <p className="text-2xl lg:text-3xl font-bold text-slate-800">{value}</p>
      <p className="text-sm text-slate-500 mt-1">{title}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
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

const PipelineCommercial = ({ transitions }) => {
  const stages = [
    { key: "Nouveau", icon: Sparkles, color: "from-blue-500 to-blue-600", bg: "bg-blue-50" },
    { key: "Contacté", icon: PhoneCall, color: "from-cyan-500 to-cyan-600", bg: "bg-cyan-50" },
    { key: "Négociation", key2: "Negociation", icon: Handshake, color: "from-purple-500 to-purple-600", bg: "bg-purple-50" },
    { key: "Converti", icon: Award, color: "from-emerald-500 to-emerald-600", bg: "bg-emerald-50" },
    { key: "Perdu", icon: Frown, color: "from-rose-500 to-rose-600", bg: "bg-rose-50" },
  ];

  const getCount = (from, to) => {
    if (!transitions?.length) return 0;
    const t = transitions.find(t => t.from === from && t.to === to);
    return t?.count || 0;
  };

  const stageCounts = {};
  stages.forEach(s => {
    const count = transitions?.filter(t => t.from === s.key || t.to === s.key)
      .reduce((acc, t) => acc + t.count, 0) || 0;
    stageCounts[s.key] = count;
  });

  return (
    <ChartCard title="Pipeline Commercial" subtitle="Flux de conversion">
      <div className="space-y-1">
        {stages.map((stage, i) => {
          const Icon = stage.icon;
          const isLast = i === stages.length - 1;
          const count = getCount(stages[i - 1]?.key, stage.key);
          const totalInStage = stageCounts[stage.key] || 0;
          return (
            <div key={stage.key}>
              <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stage.color} flex items-center justify-center shrink-0 shadow-sm`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700">{stage.key}</p>
                  {i > 0 && (
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <ArrowRight className="w-3 h-3 text-slate-300" />
                      <span className="text-xs text-slate-400">
                        {count} depuis {stages[i - 1]?.key}
                      </span>
                    </div>
                  )}
                </div>
                <div className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 ring-1 ring-amber-200">
                  {totalInStage}
                </div>
              </div>
              {!isLast && <div className="ml-5 w-0.5 h-3 bg-slate-100 mx-auto" />}
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
};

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

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth'
      });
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

      {/* Liste avec scroll fixe */}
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
  const [objTypeFilter, setObjTypeFilter] = useState("all");
  const [objTypes, setObjTypes] = useState([]);

  const fetchStats = useCallback(async (p, t) => {
    const activePeriod = p || period;
    const activeType = t ?? objTypeFilter;
    setLoading(true);
    try {
      const res = await getDashboardStats(activePeriod, activeType);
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
    } catch {
      console.error("Failed to load dashboard stats");
      setData({
        total_leads: 25, converted_leads: 14, lost_leads: 3, conversion_rate: 56,
        total_revenue: 125000, potential_revenue: 45000, paid_revenue: 80000,
        total_clients: 18, active_subscriptions: 12,
        total_activities: 156, pending_activities: 8, open_tickets: 4, upcoming_activities_count: 6, unread_notifications: 3,
        leads_evolution: [
          { date: "2026-05-01", count: 12 }, { date: "2026-05-05", count: 15 },
          { date: "2026-05-10", count: 18 }, { date: "2026-05-15", count: 14 },
          { date: "2026-05-20", count: 20 }, { date: "2026-05-25", count: 22 },
          { date: "2026-05-30", count: 25 },
        ],
        revenue_evolution: [
          { month: "Jan", revenue: 15000, lost: 3000 },
          { month: "Fév", revenue: 22000, lost: 4500 },
          { month: "Mar", revenue: 28000, lost: 2000 },
          { month: "Avr", revenue: 35000, lost: 6000 },
          { month: "Mai", revenue: 42000, lost: 3500 },
          { month: "Juin", revenue: 10000, lost: 12000 },
        ],
        pipeline_transitions: [
          { from: "Nouveau", to: "Contacté", count: 8 },
          { from: "Contacté", to: "Négociation", count: 1 },
          { from: "Négociation", to: "Converti", count: 0 },
          { from: "Converti", to: "Perdu", count: 3 },
        ],
        recent_leads: [
          { id: 1, name: "mili", created_at: "13 heures", status: "new", priority: "medium" },
          { id: 2, name: "hell", created_at: "2 jours", status: "new", priority: "medium" },
          { id: 3, name: "Energier Renouvelable", created_at: "1 jour", status: "contacted", priority: "high" },
        ],
        recent_activities: [
          { id: 1, subject: "Appel de suivi", user: "SALMA FOUAJ", lead_name: "hell", due_date: "2026-06-03 23:44", type: "call", status: "completed" },
          { id: 2, subject: "Négociation projet énergies", user: "SALMA FOUAJ", lead_name: "Energier Renouvelable", due_date: "2026-06-04 23:53", type: "meeting", status: "pending" },
          { id: 3, subject: "Relance client", user: "SALMA FOUAJ", lead_name: "mili", due_date: "2026-06-05 10:00", type: "task", status: "pending" },
          { id: 4, subject: "Appel prospection", user: "Ahmed Benali", lead_name: "TechStart", due_date: "2026-06-05 14:00", type: "call", status: "completed" },
          { id: 5, subject: "Réunion stratégique", user: "Fatima Zahra", lead_name: "GreenEnergy", due_date: "2026-06-06 09:00", type: "meeting", status: "pending" },
          { id: 6, subject: "Envoi devis", user: "SALMA FOUAJ", lead_name: "hell", due_date: "2026-06-06 15:30", type: "task", status: "completed" },
          { id: 7, subject: "Préparation contrat", user: "Fatima Zahra", lead_name: "WindPower", due_date: "2026-06-07 16:30", type: "task", status: "pending" },
        ],
        upcoming_deadlines: [
          { id: 1, subject: "Relance client", lead_name: "mili", due_date: "2026-06-05" },
          { id: 2, subject: "Proposition commerciale", lead_name: "hell", due_date: "2026-06-06" },
        ],
        top_sources: [
          { name: "Site Web", count: 8 },
          { name: "Recommandation", count: 5 },
          { name: "Réseaux sociaux", count: 4 },
          { name: "Salon", count: 3 },
          { name: "Email", count: 2 },
        ],
        top_performers: [
          { id: 1, name: "SALMA FOUAJ", leads_count: 12, revenue: 45000, avatar_path: null },
          { id: 2, name: "Ahmed Benali", leads_count: 8, revenue: 32000, avatar_path: null },
          { id: 3, name: "Fatima Zahra", leads_count: 5, revenue: 21000, avatar_path: null },
        ],
        recent_notifications: [
          { id: 1, title: "Nouveau lead", message: "Un nouveau lead a été ajouté", created_at: "Il y a 2 heures", read: false },
          { id: 2, title: "Rendez-vous", message: "Réunion dans 30 minutes", created_at: "Il y a 1 heure", read: false },
        ],
        leads_by_status: [
          { status: "new", count: 5 }, { status: "contacted", count: 3 },
          { status: "negotiation", count: 2 }, { status: "converted", count: 14 }, { status: "lost", count: 3 },
        ],
        objectives_list: [],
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

  useEffect(() => { fetchStats(); if (view === "team") fetchTeam(); }, [fetchStats, view, fetchTeam, period]);

  const handleViewAllActivities = () => {
    console.log("Voir toutes les activités");
  };

  const kpiCards = data ? [
    {
      title: "Total Leads", value: data.total_leads,
      icon: Users, color: { bg: "bg-blue-50", text: "text-blue-600" },
      subtitle: `${data.converted_leads} convertis · ${data.lost_leads} perdus`,
    },
    {
      title: "Taux de Conversion", value: `${data.conversion_rate}%`,
      icon: TrendingUp, color: { bg: "bg-emerald-50", text: "text-emerald-600" },
      trend: data.conversion_rate >= 20 ? "up" : "down",
      trendLabel: `${data.conversion_rate >= 20 ? "+" : ""}${data.conversion_rate}%`,
    },
    {
      title: "Revenu Total", value: formatCurrency(data.total_revenue),
      icon: DollarSign, color: { bg: "bg-purple-50", text: "text-purple-600" },
      subtitle: `${formatCurrency(data.paid_revenue)} facturé · ${formatCurrency(data.potential_revenue)} potentiel`,
    },
    {
      title: "Clients", value: data.total_clients,
      icon: Target, color: { bg: "bg-cyan-50", text: "text-cyan-600" },
      subtitle: `${data.active_subscriptions} abonnements actifs`,
    },
    {
      title: "Activités", value: data.total_activities,
      icon: Activity, color: { bg: "bg-amber-50", text: "text-amber-600" },
      subtitle: `${data.pending_activities} en attente`,
    },
    {
      title: "Tickets Ouverts", value: data.open_tickets,
      icon: Ticket, color: { bg: "bg-rose-50", text: "text-rose-600" },
      subtitle: `${data.upcoming_activities_count} échéances cette semaine`,
    },
    {
      title: "Objectifs Revenu", value: `${data.revenue_objectives_count || 0}`,
      icon: Target, color: { bg: "bg-orange-50", text: "text-orange-600" },
      subtitle: `${formatCurrency(data.revenue_objectives_current || 0)} / ${formatCurrency(data.revenue_objectives_target || 0)}`,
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
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {kpiCards.map((card, i) => (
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

            <ChartCard title="Revenus vs Pertes" subtitle="Revenus et pertes mensuels (6 mois)">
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
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(v) => formatCurrency(v)} />
                  <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="lost" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Charts Row 2: Leads by Status (Pie) + Top Sources + Pipeline Commercial */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ChartCard title="Répartition des Leads" subtitle="Par statut">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={data.leads_by_status?.length ? data.leads_by_status : []}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {data.leads_by_status?.map((entry) => (
                      <Cell key={entry.status} fill={COLORS[entry.status] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-2">
                {Object.entries(statusConfig).map(([key, cfg]) => (
                  <div key={key} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[key] }} />
                    <span className="text-xs text-slate-500">{cfg.label}</span>
                  </div>
                ))}
              </div>
            </ChartCard>

            {/* Top Sources */}
            <ChartCard title="Top Sources" subtitle="D'où viennent vos leads">
              {data.top_sources?.length ? (
                <div className="space-y-4">
                  {data.top_sources.map((source, i) => {
                    const total = data.top_sources.reduce((s, x) => s + x.count, 0);
                    const pct = total > 0 ? (source.count / total) * 100 : 0;
                    return (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-medium text-slate-700">{source.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500">{source.count}</span>
                            <span className="text-xs text-slate-400">({Math.round(pct)}%)</span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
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
                <p className="text-sm text-slate-400 text-center py-8">Aucune source de leads</p>
              )}
            </ChartCard>

            <PipelineCommercial transitions={data.pipeline_transitions} />
          </div>

          {/* Objectifs - Évolution + Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Line chart - 3 cols */}
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-800">Évolution des Objectifs</h3>
                <div className="flex items-center gap-2">
                  <select
                    value={objTypeFilter}
                    onChange={(e) => setObjTypeFilter(e.target.value)}
                    className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 bg-white focus:outline-none focus:border-blue-400"
                  >
                    <option value="all">Tous les types</option>
                    {objTypes.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-purple-500 inline-block" /> Cible</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-emerald-500 inline-block" /> Réalisé</span>
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={150}>
                <AreaChart data={data.objectives_evolution?.length ? data.objectives_evolution : []} margin={{ top: 0, right: 0, bottom: 0, left: -15 }}>
                  <defs>
                    <linearGradient id="objTargetGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="objCurrentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 11, padding: "6px 10px" }} formatter={(v) => formatCurrency(v)} />
                  <Area type="monotone" dataKey="target" name="Cible" stroke="#8B5CF6" strokeWidth={1.5} fill="url(#objTargetGrad)" strokeDasharray="4 3" dot={false} />
                  <Area type="monotone" dataKey="current" name="Réalisé" stroke="#10B981" strokeWidth={1.5} fill="url(#objCurrentGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
              {/* Liste des objectifs affichés */}
              {(data.objectives_list || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-slate-100">
                  {(data.objectives_list || []).map(obj => (
                    <span key={obj.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 text-xs text-slate-500 border border-slate-100">
                      <span className={`w-1.5 h-1.5 rounded-full ${obj.progress >= 100 ? 'bg-emerald-500' : obj.progress >= 50 ? 'bg-blue-500' : 'bg-rose-500'}`} />
                      {obj.title}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Donut - 2 cols */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
              <h3 className="text-sm font-semibold text-slate-800 mb-2">Statut des Objectifs</h3>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  {(() => {
                    const list = data.objectives_list || [];
                    const achieved = list.filter(o => o.progress >= 100).length;
                    const atRisk = list.filter(o => o.progress < 50).length;
                    const inProgress = list.length - achieved - atRisk;
                    const pieData = list.length === 0
                      ? [{ name: "Aucun objectif", value: 1, color: "#e2e8f0" }]
                      : [
                          ...(achieved > 0 ? [{ name: "Atteints", value: achieved, color: "#10B981" }] : []),
                          ...(inProgress > 0 ? [{ name: "En cours", value: inProgress, color: "#3B82F6" }] : []),
                          ...(atRisk > 0 ? [{ name: "À risque", value: atRisk, color: "#F43F5E" }] : []),
                        ];
                    return (
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                        {pieData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Pie>
                    );
                  })()}
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom Sections: Recent Leads + Activities with SCROLL */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Recent Leads */}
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
              <button className="w-full mt-3 text-sm text-blue-600 font-medium hover:text-blue-700 text-center py-2 rounded-lg hover:bg-blue-50 transition-colors">
                Voir tous les leads →
              </button>
            </div>

            {/* Recent Activities WITH SCROLL - Composant spécial */}
            <RecentActivities
              activities={data.recent_activities}
              onViewAll={handleViewAllActivities}
            />
          </div>
        </>
      ) : (
        <>
          {/* Team View - Professional Dashboard */}
          {teamLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
          ) : team.length > 0 ? (
            <div className="space-y-6">
              {/* Stats Cards Row */}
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

              {/* Charts Row */}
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
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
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
                      >
                        {(activityTeamData.length ? activityTeamData : [{ name: "Aucune", value: 1, color: "#e2e8f0" }]).map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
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

              {/* Revenue Chart */}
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
                    <Tooltip formatter={(val) => formatCurrency(val)} contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }} />
                    <Area type="monotone" dataKey="revenu" name="Revenu" stroke="#f59e0b" strokeWidth={2} fill="url(#revenueGradientTeam)" dot={{ r: 4, fill: "#f59e0b", stroke: "#fff", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Search & Filters */}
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

              {/* Members Grid/Table */}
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
  );
}
