import {
  User, MapPin, Mail, Phone, Tag, FolderOpen,
  Building2, Briefcase, X, Edit3, Trash2, Calendar, Clock,
  Award, HelpCircle, StickyNote, FileText, Flag
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import api from "../../services/api";
import { getClientActivities, updateActivityStatus, deleteActivity } from "../../services/activityService";
import ClientForm from "./ClientForm";
import { useSettings } from "../../context/SettingsContext";
import ActivityTimeline from "../../components/Activities/ActivityTimeline";

export default function ClientDetail({ client, onClose, onRefresh }) {
  const { t, formatDate } = useSettings();
  const [showEditForm, setShowEditForm] = useState(false);
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);

  const fetchActivities = useCallback(async () => {
    if (!client?.id) return;
    setLoadingActivities(true);
    try {
      const res = await getClientActivities(client.id);
      const data = Array.isArray(res) ? res : res.data || [];
      setActivities(data);
    } catch (err) {
      console.error("Erreur chargement activités:", err);
      setActivities([]);
    } finally {
      setLoadingActivities(false);
    }
  }, [client?.id]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleActivityStatusChange = async (activityId, newStatus) => {
    try {
      await updateActivityStatus(activityId, newStatus);
      await fetchActivities();
    } catch (err) {
      console.error("Erreur mise à jour activité:", err);
    }
  };

  const handleActivityDelete = async (activityId) => {
    if (!window.confirm("Supprimer cette activité ?")) return;
    try {
      await deleteActivity(activityId);
      await fetchActivities();
    } catch (err) {
      console.error("Erreur suppression activité:", err);
    }
  };

  if (!client) return null;

  const handleDelete = async () => {
    if (!window.confirm(t('clients.delete_confirm_client'))) return;
    try {
      await api.delete(`/clients/${client.id}`);
      onRefresh?.();
      onClose();
    } catch (error) {
      console.error("Erreur suppression:", error);
    }
  };

  const getStatusLabel = (status) => {
    if (!status) return null;
    return status === "converted" ? t('clients.converted_status') : status === "in_progress" ? t('clients.in_progress_status') : status;
  };

  const getPriorityLabel = (priority) => {
    if (!priority) return null;
    return priority === "high" ? t('priority.high') : priority === "medium" ? t('priority.medium') : priority === "low" ? t('priority.low') : priority;
  };

  const infoSections = [
    {
      title: t('lead_form.general_section'),
      icon: Building2,
      color: "text-blue-500",
      bgColor: "bg-blue-50",
      fields: [
        { label: t('common.name'), value: client.name, icon: Building2, color: "text-blue-600" },
        { label: t('common.city'), value: client.city, icon: MapPin, color: "text-green-600" },
      ]
    },
    {
      title: t('lead_form.contact_section'),
      icon: Mail,
      color: "text-indigo-500",
      bgColor: "bg-indigo-50",
      fields: [
        { label: t('lead_form.contact_name'), value: client.contact_name, icon: User, color: "text-purple-600" },
        { label: t('common.email'), value: client.contact_email, icon: Mail, color: "text-indigo-600" },
        { label: t('common.phone'), value: client.contact_phone, icon: Phone, color: "text-green-600" },
      ]
    },
    {
      title: t('clients.classification'),
      icon: Tag,
      color: "text-orange-500",
      bgColor: "bg-orange-50",
      fields: [
        { label: t('common.category'), value: client.category?.name, icon: FolderOpen, color: "text-orange-600", badge: true },
        { label: t('common.status'), value: getStatusLabel(client.status), icon: Tag, color: "text-blue-600", badge: true },
        { label: t('common.priority'), value: getPriorityLabel(client.priority), icon: Flag, color: "text-red-600", badge: true },
      ]
    }
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fadeIn">
        <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl animate-slideUp dark:bg-slate-800/40">
          
          {/* Header avec gradient et actions */}
          <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">{client.name}</h2>
                    <p className="text-blue-100 text-sm mt-1">ID: #{client.id} • Créé le {formatDate(client.created_at)}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowEditForm(true)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all hover:scale-105">
                  <Edit3 className="w-5 h-5" />
                </button>
                <button onClick={handleDelete} className="p-2 rounded-lg bg-white/10 hover:bg-red-500/30 transition-all hover:scale-105">
                  <Trash2 className="w-5 h-5" />
                </button>
                <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all hover:scale-105 ml-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Corps avec sections organisées */}
          <div className="p-8 space-y-8">
            {infoSections.map((section, idx) => (
              <div key={idx} className="animate-slideIn" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/50">
                    <div className={`p-2 rounded-xl ${section.bgColor}`}>
                      <section.icon className={`w-5 h-5 ${section.color}`} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{section.title}</h3>
                    <div className="flex-1" />
                    <span className="text-xs text-gray-400 dark:text-slate-400">{section.fields.length} informations</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.fields.map((field, fieldIdx) => {
                    const IconComponent = field.icon;
                    const displayValue = field.value || "Non renseigné";
                    const isPlaceholder = !field.value;
                    
                    return (
                      <div key={fieldIdx} className="group relative rounded-xl border border-gray-200 bg-white p-4 transition-all duration-300 hover:shadow-lg hover:border-gray-300 hover:scale-[1.02] dark:border-slate-700/50 dark:bg-slate-800/40 dark:hover:border-slate-600">
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${isPlaceholder ? 'bg-gray-100 dark:bg-slate-700' : 'bg-gray-50 dark:bg-slate-700/50'} group-hover:bg-gradient-to-br group-hover:from-blue-50 group-hover:to-indigo-50 transition-all duration-300`}>
                            <IconComponent className={`w-4 h-4 ${isPlaceholder ? 'text-gray-400 dark:text-slate-400' : field.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-300 mb-1">{field.label}</p>
                            {field.badge ? (
                              <span className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 border border-gray-200 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600">
                                {displayValue}
                              </span>
                            ) : (
                              <p className={`text-sm font-medium break-words ${isPlaceholder ? 'text-gray-400 italic dark:text-slate-400' : 'text-gray-900 dark:text-white'}`}>
                                {displayValue}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 via-blue-500/0 to-indigo-500/0 group-hover:from-blue-500/5 group-hover:to-indigo-500/5 transition-all duration-300 pointer-events-none" />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* SECTION NOTES - TOUJOURS AFFICHÉE */}
            <div className="animate-slideIn" style={{ animationDelay: "0.25s" }}>
              <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-amber-100 dark:border-amber-800/50">
                <div className="p-2 rounded-xl bg-amber-50">
                  <StickyNote className="w-5 h-5 text-amber-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Notes</h3>
                <div className="flex-1" />
                <span className="text-xs text-amber-500">Informations complémentaires</span>
              </div>
              
              <div className="group relative rounded-xl border border-amber-200 bg-amber-50/30 p-5 transition-all duration-300 hover:shadow-lg hover:border-amber-300 dark:border-amber-700/50 dark:bg-amber-900/20 dark:hover:border-amber-600">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-amber-100">
                    <FileText className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-2">Notes sur le client</p>
                    {client.notes && client.notes.trim() !== "" ? (
                      <p className="text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {client.notes}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-400 italic dark:text-slate-400">
                        Aucune note enregistrée pour ce client
                      </p>
                    )}
                  </div>
                </div>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-500/0 via-amber-500/0 to-amber-500/0 group-hover:from-amber-500/5 group-hover:to-amber-500/5 transition-all duration-300 pointer-events-none" />
              </div>
            </div>

            {/* Section activité */}
            <div className="animate-slideIn" style={{ animationDelay: "0.3s" }}>
              <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-100 dark:border-slate-700/50">
                <div className="p-2 rounded-xl bg-purple-50">
                  <Clock className="w-5 h-5 text-purple-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Activité</h3>
                <div className="flex-1" />
                <span className="text-xs text-gray-400 dark:text-slate-400">{activities.length} activité{activities.length !== 1 ? 's' : ''}</span>
              </div>
              {loadingActivities ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-3 border-gray-200 rounded-full border-t-purple-500 animate-spin dark:border-slate-600" />
                </div>
              ) : activities.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl dark:bg-slate-800/40">
                  <Clock className="h-12 w-12 text-gray-300 mx-auto mb-3 dark:text-slate-500" />
                  <p className="text-gray-500 font-medium dark:text-slate-300">Aucune activité</p>
                  <p className="text-sm text-gray-400 mt-1 dark:text-slate-400">Les activités du lead associé apparaîtront ici</p>
                </div>
              ) : (
                <ActivityTimeline
                  activities={activities}
                  onStatusChange={handleActivityStatusChange}
                  onDelete={handleActivityDelete}
                />
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-4 flex justify-end dark:bg-slate-900 dark:border-slate-700/50">
            <button onClick={onClose} className="px-6 py-2.5 rounded-xl border-2 border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-400 transition-all hover:shadow-md dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/30 dark:hover:border-slate-500">
              Fermer
            </button>
          </div>
        </div>
      </div>

      {showEditForm && (
        <ClientForm
          client={client}
          onCancel={() => setShowEditForm(false)}
          onSuccess={() => { onRefresh?.(); setShowEditForm(false); onClose(); }}
        />
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-slideUp { animation: slideUp 0.4s ease-out; }
        .animate-slideIn { animation: slideIn 0.3s ease-out forwards; opacity: 0; }
      `}</style>
    </>
  );
}