import { useState, useEffect } from 'react';
import api from '../services/api';
import { useSettings } from "../context/SettingsContext";
import {
  User, MapPin, Mail, Phone, Tag, Flag,
  FolderOpen, UserCheck, Calendar, Clock,
  Building2, Globe, Briefcase, Award,
  X, Download, Share2, Edit3, Trash2,
  Activity, UserPlus, PenTool, Eye, AtSign, Smartphone, Home, Layers, Users,
  MessageCircle, FileText, CheckCircle, TrendingUp,
  XCircle
} from "lucide-react";

export default function LeadDetail({ lead, onClose, onEdit, onDelete, onUpdate }) {
  const { t, formatCurrency, formatDate, formatDateTime, formatTime } = useSettings();
  const [history, setHistory] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    if (lead && lead.id) {
      fetchLeadHistory();
      fetchLeadActivities();
    }
  }, [lead]);

  const fetchLeadHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await api.get(`/pipeline/leads/${lead.id}/history`);
      console.log('📜 Historique reçu:', response.data);
      
      if (response.data.success && response.data.data) {
        setHistory(response.data.data);
      } else {
        setHistory([]);
      }
    } catch (error) {
      console.error('Erreur chargement historique:', error);
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchLeadActivities = async () => {
    try {
      const response = await api.get(`/leads/${lead.id}/activities`);
      setActivities(response.data.data || []);
    } catch (error) {
      console.log('Pas d\'activités');
      setActivities([]);
    }
  };

  if (!lead) return null;

  const getStatusConfig = (status) => {
    const configs = {
      new: { label: t('status.new'), color: "bg-slate-100 text-slate-700", icon: "🆕", bgLight: "bg-slate-50" },
      contacted: { label: t('status.contacted'), color: "bg-blue-100 text-blue-700", icon: "📞", bgLight: "bg-blue-50" },
      negotiation: { label: t('status.negotiation'), color: "bg-amber-100 text-amber-700", icon: "🤝", bgLight: "bg-amber-50" },
      converted: { label: t('status.converted'), color: "bg-emerald-100 text-emerald-700", icon: "✅", bgLight: "bg-emerald-50" },
      lost: { label: t('status.lost'), color: "bg-rose-100 text-rose-700", icon: "❌", bgLight: "bg-rose-50" }
    };
    return configs[status] || configs.new;
  };

  const getPriorityConfig = (priority) => {
    const configs = {
      low: { label: t('priority.low'), color: "bg-green-100 text-green-700", icon: "🟢" },
      medium: { label: t('priority.medium'), color: "bg-yellow-100 text-yellow-700", icon: "🟡" },
      high: { label: t('priority.high'), color: "bg-red-100 text-red-700", icon: "🔴" }
    };
    return configs[priority] || configs.medium;
  };

  const formatDateTimeLocal = (date) => {
    if (!date) return t('lead_detail.unknown_date');
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return t('lead_detail.today');
    if (diffDays === 1) return t('messaging.yesterday');
    return formatDate(date);
  };

  const getStageName = (stageId) => {
    const stages = {
      1: t('status.new'),
      2: t('status.contacted'),
      3: t('status.negotiation'),
      4: t('status.converted'),
      5: t('status.lost')
    };
    return stages[stageId] || `${t('pipeline.stage')} ${stageId}`;
  };

  const statusConfig = getStatusConfig(lead.status);
  const priorityConfig = getPriorityConfig(lead.priority);

  // تحضير الـ timeline مرتب حسب التاريخ
  const sortedHistory = [...history].sort((a, b) => 
    new Date(b.created_at) - new Date(a.created_at)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl">
        
        {/* ========== HEADER ========== */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-5">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{lead.name}</h2>
                  <p className="text-sm text-gray-500">{t('lead_detail.opportunity', { name: lead.name })}</p>
                </div>
              </div>
              
              {/* Badges comme dans l'image */}
              <div className="flex flex-wrap gap-2 mt-3">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${statusConfig.color}`}>
                  <span>{statusConfig.icon}</span>
                  <span>{statusConfig.label}</span>
                </div>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${priorityConfig.color}`}>
                  <span>{priorityConfig.icon}</span>
                  <span>{priorityConfig.label}</span>
                </div>
                {lead.potential_value && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-100 text-emerald-700">
                    <Award size={12} />
                    <span>{formatCurrency(lead.potential_value)}</span>
                  </div>
                )}
              </div>
            </div>
            
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
              <X size={20} className="text-gray-500" />
            </button>
          </div>
        </div>

        {/* ========== BODY ========== */}
        <div className="p-6">
          
          {/* SECTION INFORMATIONS - 3 colonnes comme image */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Colonne 1: Infos générales */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-700">
                <Building2 size={16} />
                <span className="text-sm font-medium">{t('lead_detail.company')}</span>
              </div>
              <p className="text-gray-900 pl-6">{lead.name || "—"}</p>
              
              {lead.city && (
                <>
                  <div className="flex items-center gap-2 text-gray-700 mt-3">
                    <MapPin size={16} />
                    <span className="text-sm font-medium">{t('lead_detail.city')}</span>
                  </div>
                  <p className="text-gray-900 pl-6">{lead.city}</p>
                </>
              )}
            </div>
            
            {/* Colonne 2: Contact */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-700">
                <User size={16} />
                <span className="text-sm font-medium">{t('lead_detail.contact')}</span>
              </div>
              <div className="pl-6 space-y-2">
                {lead.contact_name && <p className="text-gray-900">{lead.contact_name}</p>}
                {lead.contact_email && (
                  <a href={`mailto:${lead.contact_email}`} className="text-indigo-600 hover:underline text-sm block">
                    {lead.contact_email}
                  </a>
                )}
                {lead.contact_phone && (
                  <a href={`tel:${lead.contact_phone}`} className="text-gray-600 text-sm block">
                    {lead.contact_phone}
                  </a>
                )}
              </div>
            </div>
            
            {/* Colonne 3: Commercial */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-700">
                <TrendingUp size={16} />
                <span className="text-sm font-medium">{t('lead_detail.commercial')}</span>
              </div>
              <div className="pl-6 space-y-2">
                <p className="text-gray-900">
                  {lead.assignedTo?.name || lead.assigned_to?.name || lead.assigned_to_name || t('leads.not_assigned')}
                </p>
                {lead.source?.name && (
                  <p className="text-xs text-gray-500">{t('lead_detail.source')}: {lead.source.name}</p>
                )}
              </div>
            </div>
          </div>

          {/* ========== RAISON DE PERTE ========== */}
          {lead.status === 'lost' && lead.lost_reason && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-lg">
              <div className="flex items-start gap-3">
                <XCircle size={18} className="text-rose-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-rose-700">Raison de la perte</p>
                  <p className="text-sm text-rose-600 mt-1">{lead.lost_reason}</p>
                </div>
              </div>
            </div>
          )}

          {/* ========== SECTION ACTIVITÉ RÉCENTE ========== */}
          <div>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200">
              <Activity size={18} className="text-indigo-600" />
              <h3 className="text-base font-semibold text-gray-800">{t('dashboard.recent_activities')}</h3>
              {loadingHistory && (
                <div className="ml-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-600 border-t-transparent"></div>
                </div>
              )}
            </div>

            <div className="space-y-0">
              {sortedHistory.length > 0 ? (
                sortedHistory.map((item, index) => {
                  const isCreation = !item.from_stage_id && item.description?.includes('créé');
                  const userName = item.user?.name || item.user?.prenom || t('nav.user');
                  const isFirst = index === 0;
                  
                  // استخراج الـ description مباشرة
                  let displayDescription = item.description || '';
                  
                  // إذا كانت description فارغة، نحاول نصنعها
                  if (!displayDescription && item.to_stage) {
                    const fromName = item.from_stage?.name || t('pipeline.previous_stage');
                    const toName = item.to_stage?.name;
                    displayDescription = `${t('pipeline.moved_from')} ${fromName} ${t('pipeline.to')} ${toName}`;
                  }
                  
                  return (
                    <div key={item.id || index} className="relative">
                      {/* Ligne verticale */}
                      {index !== sortedHistory.length - 1 && (
                        <div className="absolute left-5 top-8 bottom-0 w-0.5 bg-gray-200"></div>
                      )}
                      
                      <div className={`relative flex gap-4 pb-5 ${isFirst ? '' : 'pt-2'}`}>
                        {/* Cercle avec icône */}
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center z-10 ${
                          isCreation ? 'bg-emerald-100' : 'bg-indigo-100'
                        }`}>
                          {isCreation ? (
                            <UserPlus size={18} className="text-emerald-600" />
                          ) : (
                            <PenTool size={18} className="text-indigo-600" />
                          )}
                        </div>
                        
                        {/* Contenu */}
                        <div className="flex-1">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-sm text-gray-700">
                              <span className="font-semibold">{userName}</span>{" "}
                              {displayDescription}
                            </p>
                            
                            <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <Calendar size={10} />
                                {formatDateTimeLocal(item.created_at)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock size={10} />
                                {formatTime(item.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : !loadingHistory ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Activity size={40} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">{t('activities.no_activities')}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* ========== FOOTER ========== */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3 rounded-b-xl">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition">
            {t('common.close')}
          </button>
          <button className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition">
            {t('common.edit')}
          </button>
        </div>
      </div>
    </div>
  );
}