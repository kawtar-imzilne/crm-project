// components/Pipeline/KanbanBoard.jsx
import { useState, useEffect } from 'react';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
    DndContext,
    DragOverlay,
    pointerWithin
} from '@dnd-kit/core';
import api from '../../services/api';
import KanbanColumn from './KanbanColumn';
import KanbanCard from './KanbanCard';
import {
    TrendingUp,
    Users,
    CheckCircle,
    XCircle,
    DollarSign,
    Clock,
    Target,
    Calendar,
    CalendarDays,
    CalendarRange,
    ArrowUp,
    ArrowDown,
    MoreVertical,
    Filter,
    ChevronLeft,
    ChevronRight,
    X,
    Zap,
    AlertCircle,
    BarChart3,
    PieChart,
    RefreshCw,
    Phone,
    Mail,
    Users as UsersIcon,
    CheckSquare,
    MessageCircle,
    Timer,
    Bell,
    MapPin,
    Briefcase,
    Flame,
    Hourglass,
    FileText,
    ArrowRight
} from 'lucide-react';
import { fr } from 'date-fns/locale';
import { registerLocale } from 'react-datepicker';
import { useNavigate } from 'react-router-dom';

registerLocale('fr', fr);

// Configuration des types d'activités
const getActivityTypeConfig = (type) => {
    const configs = {
        call: { icon: Phone, label: 'Appel', bgColor: 'bg-blue-100', textColor: 'text-blue-700', iconBg: 'bg-blue-500' },
        email: { icon: Mail, label: 'Email', bgColor: 'bg-cyan-100', textColor: 'text-cyan-700', iconBg: 'bg-cyan-500' },
        meeting: { icon: UsersIcon, label: 'Réunion', bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', iconBg: 'bg-amber-500' },
        task: { icon: CheckSquare, label: 'Tâche', bgColor: 'bg-red-100', textColor: 'text-red-700', iconBg: 'bg-rose-500' },
        note: { icon: MessageCircle, label: 'Note', bgColor: 'bg-purple-100', textColor: 'text-purple-700', iconBg: 'bg-purple-500' },
    };
    return configs[type] || configs.note;
};

// Configuration des priorités
const getPriorityStyle = (priority) => {
    const configs = {
        low: { bgColor: 'bg-green-100', textColor: 'text-green-700', label: 'Basse', emoji: '🟢', order: 3 },
        medium: { bgColor: 'bg-yellow-100', textColor: 'text-yellow-700', label: 'Moyenne', emoji: '🟡', order: 2 },
        high: { bgColor: 'bg-red-100', textColor: 'text-red-700', label: 'Haute', emoji: '🔴', order: 1 },
    };
    return configs[priority] || configs.medium;
};

const getDaysRemaining = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

const getUrgencyIcon = (daysRemaining) => {
    if (daysRemaining <= 1) return <Flame className="w-4 h-4 text-red-500" />;
    if (daysRemaining <= 3) return <Hourglass className="w-4 h-4 text-orange-500" />;
    if (daysRemaining <= 7) return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    return <CalendarDays className="w-4 h-4 text-green-500" />;
};

const KanbanBoard = () => {
    const navigate = useNavigate();
    const [stages, setStages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [activeCard, setActiveCard] = useState(null);
    const [dateRange, setDateRange] = useState([new Date(), new Date()]);
    const [startDate, endDate] = dateRange;
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [quickFilter, setQuickFilter] = useState('week');
    const [refreshing, setRefreshing] = useState(false);
    const [urgentActivities, setUrgentActivities] = useState([]);
    const [loadingActivities, setLoadingActivities] = useState(false);
    const [lostModal, setLostModal] = useState({ show: false, lead: null, sourceStage: null, targetStage: null });
    const [lostReason, setLostReason] = useState('');

    const statsData = stats ?? {
        total: 0,
        conversion_rate: 0,
        by_stage: {},
        potential_value: 0,
        lost: 0,
        negotiating: 0,
        trends: {}
    };

    // Appel initial au chargement
    useEffect(() => {
        fetchPipeline();
        fetchStats();
        fetchUrgentActivities();
    }, []);

    // Quand les dates changent, mettre à jour pipeline ET stats
    useEffect(() => {
        if (startDate && endDate) {
            fetchPipeline();
            fetchStats();
            fetchUrgentActivities();
        }
    }, [startDate, endDate]);

    // Helper pour formater les dates en YYYY-MM-DD
    const formatDateForApi = (date) => {
        if (!date) return null;
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const fetchPipeline = async () => {
        try {
            setLoading(true);
            const params = {};

            if (startDate && endDate) {
                params.start_date = formatDateForApi(startDate);
                params.end_date = formatDateForApi(endDate);
            }

            const response = await api.get('/pipeline', { params });
            setStages(response.data.data.stages || []);
        } catch (error) {
            console.error('Erreur pipeline:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const params = {};
            if (startDate && endDate) {
                params.start_date = formatDateForApi(startDate);
                params.end_date = formatDateForApi(endDate);
            }
            const response = await api.get('/pipeline/stats', { params });
            setStats(response.data.data || null);
        } catch (error) {
            console.error('Erreur stats:', error);
        }
    };

    // Récupérer UNIQUEMENT les activités urgentes de cette semaine (dans les 7 jours)
    const fetchUrgentActivities = async () => {
        try {
            setLoadingActivities(true);

            // Calculer la date de fin de semaine (aujourd'hui + 7 jours)
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const endOfWeek = new Date(today);
            endOfWeek.setDate(today.getDate() + 7);
            endOfWeek.setHours(23, 59, 59, 999);

            const params = {
                start_date: formatDateForApi(today),
                end_date: formatDateForApi(endOfWeek)
            };

            const response = await api.get('/activities/calendar-events', { params });
            const activities = Array.isArray(response.data) ? response.data : (response.data.data || []);

            // Filtrer UNIQUEMENT les activités urgentes (dans les 7 jours)
            const urgent = activities
                .map(act => ({
                    id: act.id,
                    lead_id: act.lead_id || (act.lead && act.lead.id),
                    subject: act.title || act.subject,
                    description: act.description,
                    due_date: act.start || act.due_date,
                    status: act.status || 'pending',
                    type: act.type || null,
                    priority: act.priority || 'medium',
                    lead_name: act.lead_name || (act.lead && act.lead.name) || null
                }))
                .filter(activity => {
                    if (!activity.due_date) return false;
                    if (activity.status === 'completed') return false;

                    const dueDate = new Date(activity.due_date);
                    dueDate.setHours(0, 0, 0, 0);

                    // Inclure uniquement les activités dans les 7 prochains jours
                    const daysRemaining = getDaysRemaining(activity.due_date);
                    return daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= 7;
                })
                .sort((a, b) => {
                    // Trier par urgence (jours restants) puis par priorité
                    const daysA = getDaysRemaining(a.due_date);
                    const daysB = getDaysRemaining(b.due_date);
                    if (daysA !== daysB) return daysA - daysB;

                    const priorityOrder = { high: 1, medium: 2, low: 3 };
                    return (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2);
                })
                .slice(0, 8); // Limiter à 8 activités urgentes maximum

            setUrgentActivities(urgent);
        } catch (error) {
            console.error('Erreur chargement activités urgentes:', error);
            setUrgentActivities([]);
        } finally {
            setLoadingActivities(false);
        }
    };

    const refreshAllData = async () => {
        setRefreshing(true);
        await Promise.all([fetchPipeline(), fetchStats(), fetchUrgentActivities()]);
        setTimeout(() => setRefreshing(false), 500);
    };

    const setQuickDateRange = (filter) => {
        setQuickFilter(filter);
        const today = new Date();
        let start = new Date();
        let end = new Date();

        switch (filter) {
            case 'week': {
                const dayOfWeek = today.getDay();
                const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                start = new Date(today);
                start.setDate(today.getDate() - diffToMonday);
                start.setHours(0, 0, 0, 0);
                end = new Date(start);
                end.setDate(start.getDate() + 6);
                end.setHours(23, 59, 59, 999);
                break;
            }
            case 'month': {
                start = new Date(today.getFullYear(), today.getMonth(), 1);
                start.setHours(0, 0, 0, 0);
                end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                end.setHours(23, 59, 59, 999);
                break;
            }
            case 'year': {
                start = new Date(today.getFullYear(), 0, 1);
                start.setHours(0, 0, 0, 0);
                end = new Date(today.getFullYear(), 11, 31);
                end.setHours(23, 59, 59, 999);
                break;
            }
            default:
                return;
        }

        setDateRange([start, end]);
        setTimeout(() => fetchUrgentActivities(), 100);
    };

    const clearDateFilter = () => {
        setQuickFilter('week');
        const today = new Date();
        const start = new Date(today);
        start.setHours(0, 0, 0, 0);
        const end = new Date(today);
        end.setDate(today.getDate() + 7);
        end.setHours(23, 59, 59, 999);
        setDateRange([start, end]);
        fetchUrgentActivities();
    };

    const formatDateRange = () => {
        if (!startDate || !endDate) return 'Choisir une période';
        const startStr = startDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        const endStr = endDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
        return `${startStr} - ${endStr}`;
    };

    // Gestion du clic sur une activité - navigation vers le lead
    const handleActivityClick = (activity) => {
        if (activity.lead_id) {
            navigate(`/leads/${activity.lead_id}`);
        }
    };

    const handleDragStart = (event) => {
        const { active } = event;
        for (const stage of stages) {
            const lead = stage.leads.find(
                (l) => l.id.toString() === active.id.toString()
            );
            if (lead) {
                setActiveCard(lead);
                break;
            }
        }
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        setActiveCard(null);
        if (!over) return;

        const activeId = active.id.toString();
        const overId = over.id.toString();

        let movedLead = null;
        let sourceStage = null;

        for (const stage of stages) {
            const lead = stage.leads.find(
                (l) => l.id.toString() === activeId
            );
            if (lead) {
                movedLead = lead;
                sourceStage = stage;
                break;
            }
        }

        if (!movedLead || !sourceStage) return;

        let targetStage = null;
        targetStage = stages.find(
            (stage) => stage.id.toString() === overId
        );

        if (!targetStage) {
            for (const stage of stages) {
                const containsLead = stage.leads.some(
                    (lead) => lead.id.toString() === overId
                );
                if (containsLead) {
                    targetStage = stage;
                    break;
                }
            }
        }

        if (!targetStage || sourceStage.id === targetStage.id) return;

        const updatedStages = stages.map((stage) => ({
            ...stage,
            leads: [...stage.leads]
        }));

        const source = updatedStages.find(
            (stage) => stage.id === sourceStage.id
        );
        const target = updatedStages.find(
            (stage) => stage.id === targetStage.id
        );

        if (!source || !target) return;

        source.leads = source.leads.filter(
            (lead) => lead.id.toString() !== activeId
        );
        target.leads.unshift({
            ...movedLead,
            stage_id: targetStage.id
        });

        setStages(updatedStages);

        if (sourceStage.name === 'Converti' && targetStage.name === 'Perdu') {
            setLostModal({ show: true, lead: movedLead, sourceStage, targetStage });
            setLostReason('');
            return;
        }

        try {
            await api.put(`/pipeline/leads/${activeId}/move`, {
                stage_id: targetStage.id,
                description: 'Déplacé automatiquement via Kanban'
            });
            fetchStats();
            fetchPipeline();
        } catch (error) {
            console.error('Erreur déplacement:', error);
            fetchPipeline();
        }
    };

    const confirmLostMove = async () => {
        if (!lostModal.lead || !lostModal.targetStage) return;
        const reason = lostReason.trim() || 'Aucune raison fournie';
        try {
            await api.put(`/pipeline/leads/${lostModal.lead.id}/move`, {
                stage_id: lostModal.targetStage.id,
                description: `Lead perdu - Raison: ${reason}`
            });
            setLostModal({ show: false, lead: null, sourceStage: null, targetStage: null });
            setLostReason('');
            fetchStats();
            fetchPipeline();
        } catch (error) {
            console.error('Erreur déplacement:', error);
            fetchPipeline();
        }
    };

    const conversionRate = statsData.conversion_rate || 0;
    const totalLeads = statsData.total || 0;
    const convertedLeads = statsData.by_stage?.Converti || 0;
    const lostLeads = statsData.lost || 0;
    const inProgressLeads = totalLeads - convertedLeads - lostLeads;

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-8 w-8 rounded-full bg-indigo-100 animate-pulse"></div>
                    </div>
                </div>
            </div>
        );
    }

    const StatCard = ({ title, value, icon: Icon, color, trend, subtitle, suffix = '' }) => (
        <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 border border-gray-200 dark:border-slate-700/50 dark:bg-slate-800/40">
            <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-300"
                style={{ background: `linear-gradient(135deg, ${color}20, transparent)` }} />
            <div className="relative z-10">
                <div className="flex items-start justify-between mb-3">
                    <div className={`rounded-xl p-2.5 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
                        style={{ backgroundColor: `${color}15` }}>
                        <Icon size={20} style={{ color: color }} />
                    </div>
                    {trend !== undefined && trend !== null && (
                        <div className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold backdrop-blur-sm
                            ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : trend < 0 ? 'bg-rose-50 text-rose-600' : 'bg-gray-50 text-gray-600 dark:text-slate-400'}`}>
                            {trend > 0 ? <ArrowUp size={12} /> : trend < 0 ? <ArrowDown size={12} /> : null}
                            {trend !== 0 && `${Math.abs(trend)}%`}
                        </div>
                    )}
                </div>
                <div>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mb-1">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                        {typeof value === 'number' ? value.toLocaleString() : value}{suffix}
                    </p>
                    {subtitle && (
                        <p className="text-xs text-gray-400 dark:text-slate-500 mt-2 flex items-center gap-1">
                            <Zap size={10} />
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-100 dark:bg-slate-700/50">
                <div className="h-full transition-all duration-500 group-hover:w-full"
                    style={{ width: '0%', backgroundColor: color }} />
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 dark:bg-none">
            <div className="p-6 lg:p-8">
                <div className="mx-auto max-w-[1600px] space-y-8">
                    {/* Header Section */}
                    <div className="relative">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="h-8 w-1 rounded-full bg-gradient-to-b from-indigo-500 to-indigo-600 animate-pulse" />
                                    <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">
                                        CRM Dashboard
                                    </p>
                                </div>
                                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-600 bg-clip-text text-transparent">
                                    Pipeline commercial
                                </h1>
                                <p className="text-gray-500 dark:text-slate-400 text-lg mt-2 flex items-center gap-2">
                                    <span>Suivez vos leads et gérez votre cycle de vente</span>
                                    <span className="inline-flex items-center gap-1 text-xs bg-gray-100 dark:bg-slate-700/50 px-2 py-0.5 rounded-full">
                                        <Target size={10} />
                                        {stages.length} étapes
                                    </span>
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-200 dark:border-slate-700/50 dark:bg-slate-800/40">
                                    {[
                                        { key: 'week', label: 'Semaine' },
                                        { key: 'month', label: 'Mois' },
                                        { key: 'year', label: 'Année' }
                                    ].map((filter) => (
                                        <button
                                            key={filter.key}
                                            onClick={() => setQuickDateRange(filter.key)}
                                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200
                                                ${quickFilter === filter.key
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-600/30 dark:bg-slate-700/50'
                                                }`}
                                        >
                                            {filter.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="relative">
                                    <button
                                        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 dark:border-slate-700/50 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-all shadow-sm group dark:bg-slate-800/40"
                                    >
                                        <Calendar size={18} className="text-indigo-500 group-hover:scale-110 transition-transform" />
                                        <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
                                            {formatDateRange()}
                                        </span>
                                        <ChevronRight size={14} className={`text-gray-400 dark:text-slate-500 transition-transform duration-200 ${isCalendarOpen ? 'rotate-90' : ''}`} />
                                    </button>

                                    {isCalendarOpen && (
                                        <div className="absolute top-full right-0 mt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700/50 p-4 dark:bg-slate-900 min-w-[340px]">
                                                <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100 dark:border-slate-700/30">
                                                    <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200 flex items-center gap-2">
                                                        <Filter size={14} className="text-indigo-500" />
                                                        Sélectionner une période
                                                    </h3>
                                                    <button
                                                        onClick={() => setIsCalendarOpen(false)}
                                                        className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-600/30 dark:bg-slate-700/50 transition-colors"
                                                    >
                                                        <X size={16} className="text-gray-400 dark:text-slate-500" />
                                                    </button>
                                                </div>

                                                <DatePicker
                                                    selected={startDate}
                                                    onChange={(update) => {
                                                        setDateRange(update);
                                                        setQuickFilter('custom');
                                                    }}
                                                    startDate={startDate}
                                                    endDate={endDate}
                                                    selectsRange
                                                    inline
                                                    locale="fr"
                                                    dateFormat="dd/MM/yyyy"
                                                    className="w-full"
                                                    calendarClassName="!border-0 !shadow-none"
                                                />

                                                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-slate-700/30">
                                                    <button
                                                        onClick={clearDateFilter}
                                                        className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        Réinitialiser
                                                    </button>
                                                    <button
                                                        onClick={() => setIsCalendarOpen(false)}
                                                        className="px-4 py-1.5 text-sm font-medium bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all shadow-sm"
                                                    >
                                                        Appliquer
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={refreshAllData}
                                    className={`p-2 rounded-xl bg-white border border-gray-200 dark:border-slate-700/50 text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-all ${refreshing ? 'animate-spin' : ''}`}
                                >
                                    <RefreshCw size={18} />
                                </button>
                            </div>
                        </div>

                        {quickFilter && startDate && endDate && (
                            <div className="flex items-center gap-2 mt-4 animate-in fade-in slide-in-from-left-2">
                                <div className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-50 to-indigo-100/50 rounded-full px-3 py-1.5 border border-indigo-200">
                                    <Filter size={12} className="text-indigo-600" />
                                    <span className="text-xs font-medium text-indigo-700 flex items-center gap-1">
                                        {quickFilter === 'week' ? (
                                            <><CalendarDays size={12} className="text-indigo-600" />Cette semaine</>
                                        ) : quickFilter === 'month' ? (
                                            <><CalendarDays size={12} className="text-indigo-600" />Ce mois-ci</>
                                        ) : quickFilter === 'year' ? (
                                            <><CalendarDays size={12} className="text-indigo-600" />Cette année</>
                                        ) : (
                                            <><CalendarRange size={12} className="text-indigo-600" />Période personnalisée</>
                                        )}
                                    </span>
                                    <button
                                        onClick={clearDateFilter}
                                        className="ml-1 p-0.5 rounded-full hover:bg-indigo-200 transition-colors"
                                    >
                                        <X size={10} className="text-indigo-600" />
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-slate-400">
                                    Du {startDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} au {endDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                        <StatCard
                            title="Total Leads"
                            value={statsData.total}
                            icon={Users}
                            color="#4F46E5"
                            trend={statsData.trends?.total}
                            subtitle="Tous les leads"
                        />
                        <StatCard
                            title="Convertis"
                            value={statsData.by_stage?.Converti || 0}
                            icon={CheckCircle}
                            color="#10B981"
                            trend={statsData.trends?.converted}
                            subtitle="Objectif atteint"
                        />
                        <StatCard
                            title="Perdus"
                            value={statsData.lost || 0}
                            icon={XCircle}
                            color="#EF4444"
                            trend={statsData.trends?.lost}
                            subtitle="À analyser"
                        />
                        <StatCard
                            title="En négociation"
                            value={statsData.negotiating || 0}
                            icon={Clock}
                            color="#F59E0B"
                            trend={statsData.trends?.negotiating}
                            subtitle="En cours"
                        />
                        <StatCard
                            title="Valeur potentielle"
                            value={(statsData.potential_value || 0).toLocaleString()}
                            icon={DollarSign}
                            color="#8B5CF6"
                            trend={statsData.trends?.potential_value}
                            suffix=" MAD"
                            subtitle="Estimation"
                        />
                    </div>

                    {/* Quick Insights Row - Carte URGENT */}
                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
    {/* Carte Performance du Pipeline */}
    <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="flex items-start justify-between p-6">
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <div className="bg-white/20 rounded-lg p-1.5">
                        <TrendingUp size={16} />
                    </div>
                    <p className="text-indigo-200 text-sm font-medium">Performance du Pipeline</p>
                </div>
                <p className="text-3xl font-bold mt-2">{conversionRate}% de conversion</p>
                <p className="text-indigo-200 text-sm flex items-center gap-2">
                    <BarChart3 size={14} />
                    {convertedLeads} lead{convertedLeads > 1 ? 's' : ''} converti{convertedLeads > 1 ? 's' : ''} sur {totalLeads} traité{totalLeads > 1 ? 's' : ''}
                </p>
                <p className="text-indigo-100 text-xs">
                    {lostLeads} perdu{lostLeads > 1 ? 's' : ''} · {inProgressLeads} en cours
                </p>
            </div>
            <div className="bg-white/20 rounded-2xl p-3 backdrop-blur-sm">
                <PieChart size={28} className="opacity-80" />
            </div>
        </div>
        <div className="mt-2 space-y-2 px-6 pb-6">
            <div className="flex justify-between text-xs text-indigo-200">
                <span>Progression</span>
                <span>{conversionRate}%</span>
            </div>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-white to-indigo-200 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${Math.min(conversionRate, 100)}%` }}
                />
            </div>
        </div>
    </div>

                        {/* ⭐⭐⭐ CARTE URGENT - AVEC ICÔNES RÉALISTES ⭐⭐⭐ */}
                        <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-200 dark:border-slate-700/50 hover:shadow-md transition-all duration-300 dark:bg-slate-800/40">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-gradient-to-br from-red-500 to-orange-500 p-2.5 shadow-sm animate-pulse">
                                       <AlertCircle size={16} className="text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-red-600 uppercase tracking-wide">URGENT</p>
                                        <p className="text-xs text-gray-400 dark:text-slate-500">
                                            {urgentActivities.length} activité{urgentActivities.length !== 1 ? 's' : ''} à traiter
                                        </p>
                                    </div>
                                </div>
                                {urgentActivities.length > 0 && (
                                    <div className="bg-red-100 rounded-full px-2 py-0.5 animate-pulse">
                                        <span className="text-xs font-bold text-red-700">
                                            ⚠️ {urgentActivities.length}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
                                {loadingActivities ? (
                                    <div className="flex items-center justify-center py-8">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-500"></div>
                                    </div>
                                ) : urgentActivities.length > 0 ? (
                                    urgentActivities.map((activity, idx) => {
                                        const typeConfig = getActivityTypeConfig(activity.type);
                                        const priorityConfig = getPriorityStyle(activity.priority);
                                        const daysRemaining = getDaysRemaining(activity.due_date);

                                        return (
                                            <div
                                                key={activity.id}
                                                onClick={() => handleActivityClick(activity)}
                                                className="group cursor-pointer p-3 rounded-xl hover:bg-red-50 transition-all duration-200 border border-red-100 hover:border-red-300 hover:shadow-sm"
                                            >
                                                <div className="flex items-start gap-3">
                                                    {/* Icône réaliste avec fond et ombre */}
                                                    <div className={`
                                                        relative p-2.5 rounded-xl shadow-md transition-all duration-200 group-hover:scale-110
                                                        ${activity.type === 'call' ? 'bg-blue-500' :
                                                            activity.type === 'email' ? 'bg-cyan-500' :
                                                                activity.type === 'meeting' ? 'bg-amber-500' :
                                                                    activity.type === 'task' ? 'bg-rose-500' :
                                                                        activity.type === 'note' ? 'bg-purple-500' :
                                                                            'bg-gray-500'}
                                                    `}>
                                                        {activity.type === 'call' && <Phone size={14} className="text-white" />}
                                                        {activity.type === 'email' && <Mail size={14} className="text-white" />}
                                                        {activity.type === 'meeting' && <UsersIcon size={14} className="text-white" />}
                                                        {activity.type === 'task' && <CheckSquare size={14} className="text-white" />}
                                                        {activity.type === 'note' && <MessageCircle size={14} className="text-white" />}
                                                        {!activity.type && <Bell size={14} className="text-white" />}

                                                        {/* Effet de brillance */}
                                                        <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-white/10 to-transparent"></div>
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        {/* En-tête avec lead et priorité */}
                                                        <div className="flex items-center justify-between gap-2 mb-1">
                                                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                                                <div className="p-0.5 rounded-full bg-indigo-100">
                                                                    <Users size={10} className="text-indigo-600" />
                                                                </div>
                                                                <span className="text-xs font-semibold text-gray-800 dark:text-slate-200 truncate hover:text-indigo-600 transition">
                                                                    {activity.lead_name || 'Lead sans nom'}
                                                                </span>
                                                                <div className={`px-1.5 py-0.5 rounded-full ${priorityConfig.bgColor} flex items-center gap-0.5`}>
                                                                    {activity.priority === 'high' && <Zap size={8} className="text-red-500" />}
                                                                    {activity.priority === 'medium' && <Clock size={8} className="text-yellow-500" />}
                                                                    {activity.priority === 'low' && <Target size={8} className="text-green-500" />}
                                                                    <span className={`text-xs font-medium ${priorityConfig.textColor}`}>
                                                                        {priorityConfig.label}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-xs">
                                                                {daysRemaining <= 1 ? (
                                                                    <Flame size={12} className="text-red-500 animate-pulse" />
                                                                ) : daysRemaining <= 3 ? (
                                                                    <Hourglass size={12} className="text-orange-500" />
                                                                ) : (
                                                                    <Timer size={12} className="text-yellow-500" />
                                                                )}
                                                                <span className={`font-bold ${daysRemaining <= 1 ? 'text-red-600 animate-pulse' :
                                                                        daysRemaining <= 3 ? 'text-orange-600' :
                                                                            'text-yellow-600'
                                                                    }`}>
                                                                    {daysRemaining === 0 ? "AUJOURD'HUI" :
                                                                        daysRemaining === 1 ? "DEMAIN" :
                                                                            `J+${daysRemaining}`}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {/* Sujet de l'activité avec icône de document */}
                                                        <div className="flex items-center gap-1.5 mt-1">
                                                            <div className="p-0.5 rounded bg-gray-100 dark:bg-slate-700/50">
                                                                <FileText size={10} className="text-gray-500 dark:text-slate-400" />
                                                            </div>
                                                            <p className="text-sm font-medium text-gray-700 dark:text-slate-300 truncate group-hover:text-gray-900 dark:text-white">
                                                                {activity.subject || activity.title || typeConfig.label}
                                                            </p>
                                                        </div>

                                                        {/* Description courte avec icône */}
                                                        {activity.description && (
                                                            <div className="flex items-start gap-1.5 mt-1">
                                                                <MessageCircle size={10} className="text-gray-400 dark:text-slate-500 mt-0.5 flex-shrink-0" />
                                                                <p className="text-xs text-gray-500 dark:text-slate-400 line-clamp-1">
                                                                    {activity.description}
                                                                </p>
                                                            </div>
                                                        )}

                                                        {/* Footer avec date, horloge et type */}
                                                        <div className="flex items-center gap-3 mt-2 pt-1.5 border-t border-dashed border-gray-100 dark:border-slate-700/30">
                                                            <div className="flex items-center gap-1">
                                                                <Calendar size={10} className="text-gray-400 dark:text-slate-500" />
                                                                <span className="text-xs text-gray-500 dark:text-slate-400">
                                                                    {activity.due_date ? new Date(activity.due_date).toLocaleDateString('fr-FR', {
                                                                        day: 'numeric',
                                                                        month: 'short',
                                                                        year: 'numeric'
                                                                    }) : 'Date non définie'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Clock size={10} className="text-gray-400 dark:text-slate-500" />
                                                                <span className="text-xs text-gray-500 dark:text-slate-400">
                                                                    {activity.due_date ? new Date(activity.due_date).toLocaleTimeString('fr-FR', {
                                                                        hour: '2-digit',
                                                                        minute: '2-digit'
                                                                    }) : '--:--'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <div className={`w-1.5 h-1.5 rounded-full ${activity.type === 'call' ? 'bg-blue-500' :
                                                                        activity.type === 'email' ? 'bg-cyan-500' :
                                                                            activity.type === 'meeting' ? 'bg-amber-500' :
                                                                                activity.type === 'task' ? 'bg-rose-500' :
                                                                                    'bg-gray-500'
                                                                    }`} />
                                                                <span className="text-xs text-gray-500 dark:text-slate-400 capitalize">
                                                                    {typeConfig.label}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-12 text-center">
                                        <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-full p-5 mb-3">
                                            <CheckCircle size={36} className="text-green-500" />
                                        </div>
                                        <p className="text-sm font-semibold text-gray-700 dark:text-slate-300">Aucune activité urgente</p>
                                        <p className="text-xs text-gray-400 dark:text-slate-500 mt-1 max-w-[200px]">
                                            Pas d'échéance dans les 7 prochains jours
                                        </p>
                                        <div className="flex items-center gap-2 mt-3 text-xs text-gray-400 dark:text-slate-500">
                                            <Bell size={10} />
                                            <span>Tout est sous contrôle</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {urgentActivities.length > 0 && (
                                <div className="mt-3 pt-2 border-t border-red-100">
                                    <p className="text-xs text-red-400 text-center flex items-center justify-center gap-1.5">
                                        <Target size={10} className="animate-pulse" />
                                        Cliquez pour voir le lead concerné
                                        <ArrowRight size={10} />
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Kanban Board Section */}
                    <div className="space-y-5">
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-1 rounded-full bg-gradient-to-b from-indigo-500 to-indigo-600" />
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Pipeline commercial</h2>
                                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-0.5">
                                        {stages.reduce((acc, stage) => acc + stage.leads.length, 0)} leads actifs
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400 bg-white px-3 py-1.5 rounded-full shadow-sm border border-gray-200 dark:border-slate-700/50 dark:bg-slate-800/40">
                                <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                                Glissez-déposez les leads entre les colonnes
                            </div>
                        </div>

                        <DndContext
                            collisionDetection={pointerWithin}
                            onDragStart={handleDragStart}
                            onDragEnd={handleDragEnd}
                        >
                            <div className="overflow-x-auto pb-6 custom-scrollbar">
                                <div className="flex gap-5 min-w-max">
                                    {stages.map((stage) => (
                                        <div key={stage.id} className="w-[340px] flex-shrink-0">
                                            <KanbanColumn
                                                id={stage.id}
                                                title={stage.name}
                                                leads={stage.leads}
                                                onLeadUpdate={fetchPipeline}
                                                onAddLead={() => { }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.2, 0.9, 0.4, 1.1)' }}>
                                {activeCard && (
                                    <div className="rotate-3 scale-105 shadow-2xl">
                                        <KanbanCard lead={activeCard} isOverlay={true} />
                                    </div>
                                )}
                            </DragOverlay>
                        </DndContext>
                    </div>

                    {/* Lost Reason Modal */}
                    {lostModal.show && (
                        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50">
                            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
                                <div className="bg-gradient-to-r from-rose-500 to-red-600 px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                            <XCircle className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white">Lead perdu</h3>
                                            <p className="text-sm text-rose-100 mt-0.5">
                                                {lostModal.lead?.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Quelle est la cause de la perte ?
                                        </label>
                                        <textarea
                                            value={lostReason}
                                            onChange={(e) => setLostReason(e.target.value)}
                                            placeholder="Ex: Budget insuffisant, délais trop courts, concurrent moins cher..."
                                            rows={4}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-400 focus:border-transparent resize-none text-sm"
                                            autoFocus
                                        />
                                    </div>
                                    <div className="flex items-center gap-3 pt-2">
                                        <button
                                            onClick={() => {
                                                setLostModal({ show: false, lead: null, sourceStage: null, targetStage: null });
                                                setLostReason('');
                                                fetchPipeline();
                                            }}
                                            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={confirmLostMove}
                                            className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 hover:from-rose-600 hover:to-red-700 transition-all"
                                        >
                                            Confirmer la perte
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default KanbanBoard;