import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { getTeamMemberReport } from "../../services/dashboardService";
import {
  ArrowLeft, Users, Target, Activity, DollarSign,
  Trophy, MapPin, PhoneCall, Briefcase, CheckCircle,
  BarChart3, Loader2
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Area, AreaChart
} from "recharts";

const statusConfig = {
  new: { label: "status.new", bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-200", dot: "bg-blue-500" },
  contacted: { label: "status.contacted", bg: "bg-cyan-50", text: "text-cyan-700", ring: "ring-cyan-200", dot: "bg-cyan-500" },
  negotiation: { label: "status.negotiation", bg: "bg-purple-50", text: "text-purple-700", ring: "ring-purple-200", dot: "bg-purple-500" },
  converted: { label: "status.converted", bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500" },
  lost: { label: "status.lost", bg: "bg-rose-50", text: "text-rose-700", ring: "ring-rose-200", dot: "bg-rose-500" },
};

const getStatusStyle = (s) => statusConfig[s] || { label: "status.unknown", bg: "bg-gray-50", text: "text-gray-600", ring: "ring-gray-200", dot: "bg-gray-400" };

const ACTIVITY_COLORS = { meetings: "#8B5CF6", calls: "#10B981", tasks: "#3B82F6" };

export default function TeamMemberReport() {
  const { t } = useSettings();
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getTeamMemberReport(id)
      .then((res) => setReport(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center text-slate-400">
        {t('common.load_error')}
      </div>
    );
  }

  const activityTypeData = [
    { name: t('common.meetings'), value: report.activities_by_type?.meetings || 0, color: ACTIVITY_COLORS.meetings },
    { name: t('common.calls'), value: report.activities_by_type?.calls || 0, color: ACTIVITY_COLORS.calls },
    { name: t('common.tasks'), value: report.activities_by_type?.tasks || 0, color: ACTIVITY_COLORS.tasks },
  ].filter((d) => d.value > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 p-4 lg:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back + Header */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('common.back')}
        </button>

        <div className="flex items-center gap-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-md shrink-0 overflow-hidden">
            {report.user.avatar_path ? (
              <img src={`http://localhost:8000/storage/${report.user.avatar_path}`} alt={report.user.name} className="h-full w-full object-cover" />
            ) : (
              report.user.name?.charAt(0)?.toUpperCase() || "U"
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{report.user.name}</h1>
            <p className="text-sm text-slate-400">{report.user.email}</p>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center gap-2 text-blue-600 mb-2">
              <Users className="w-4 h-4" />
              <span className="text-xs font-medium">{t('team.total_leads')}</span>
            </div>
            <p className="text-3xl font-bold text-slate-800">{report.kpis.total_leads}</p>
            <p className="text-xs text-slate-400 mt-1">
              {t('team.converted_leads').replace('{count}', report.kpis.converted_leads)} · {t('team.lost_leads').replace('{count}', report.kpis.lost_leads)}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <Target className="w-4 h-4" />
              <span className="text-xs font-medium">{t('team.conversion')}</span>
            </div>
            <p className="text-3xl font-bold text-slate-800">{report.kpis.conversion_rate}%</p>
            <p className="text-xs text-slate-400 mt-1">{t('team.conversion_rate')}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center gap-2 text-purple-600 mb-2">
              <Activity className="w-4 h-4" />
              <span className="text-xs font-medium">{t('team.activities')}</span>
            </div>
            <p className="text-3xl font-bold text-slate-800">{report.kpis.total_activities}</p>
            <p className="text-xs text-slate-400 mt-1">{report.kpis.completed_activities} terminées · {report.kpis.pending_activities} en attente</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center gap-2 text-amber-600 mb-2">
              <DollarSign className="w-4 h-4" />
              <span className="text-xs font-medium">{t('team.revenue')}</span>
            </div>
            <p className="text-3xl font-bold text-slate-800">{t('common.currency').replace('{amount}', report.kpis.revenue)}</p>
            <p className="text-xs text-slate-400 mt-1">{t('team.generated')}</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-1">{t('team.activity_evolution')}</h3>
            <p className="text-xs text-slate-400 mb-4">{t('team.last_30_days')}</p>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={report.activity_evolution?.length ? report.activity_evolution : []}>
                <defs>
                  <linearGradient id="actGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={(v) => v?.slice(5) || ""} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
                <Area type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} fill="url(#actGradient)" dot={{ r: 3, fill: "#6366F1" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-1">{t('team.activity_distribution')}</h3>
            <p className="text-xs text-slate-400 mb-4">{t('team.by_type')}</p>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={activityTypeData.length ? activityTypeData : [{ name: t('common.none'), value: 1, color: "#e2e8f0" }]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={3}
                >
                  {activityTypeData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-2">
              {[
                { label: t('common.meetings'), key: "meetings", color: ACTIVITY_COLORS.meetings },
                { label: t('common.calls'), key: "calls", color: ACTIVITY_COLORS.calls },
                { label: t('common.tasks'), key: "tasks", color: ACTIVITY_COLORS.tasks },
              ].map(({ label, key, color }) => (
                <div key={key} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-xs text-slate-500">{label} ({report.activities_by_type?.[key] || 0})</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Objectives */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-800">{t('objectives.assigned')}</h3>
          </div>
          {report.objectives?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {report.objectives.map((obj) => (
                <div key={obj.id} className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{obj.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {obj.type} · {obj.current_amount.toLocaleString("fr-FR")} / {obj.target_amount.toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <div className="w-32 text-right">
                    <div className="w-full bg-slate-200 rounded-full h-2.5">
                      <div
                        className={`h-full rounded-full ${obj.progress >= 100 ? "bg-emerald-500" : obj.progress >= 50 ? "bg-blue-500" : "bg-amber-500"}`}
                        style={{ width: `${Math.min(obj.progress, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{obj.progress}%</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-6">{t('objectives.none_assigned')}</p>
          )}
        </div>

        {/* Recent Leads */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-4 h-4 text-blue-500" />
            <h3 className="text-sm font-semibold text-slate-800">{t('team.recent_leads')}</h3>
          </div>
          {report.recent_leads?.length ? (
            <div className="space-y-1.5">
              {report.recent_leads.map((lead) => {
                const ss = getStatusStyle(lead.status);
                return (
                  <div key={lead.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                    <p className="text-sm font-medium text-slate-700">{lead.name}</p>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium ${ss.bg} ${ss.text} ring-1 ${ss.ring}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${ss.dot}`} />
                        {t(ss.label)}
                      </span>
                      <span className="text-xs text-slate-400">{lead.created_at}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-400 text-center py-6">{t('team.no_leads')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
