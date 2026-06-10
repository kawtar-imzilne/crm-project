import React, { useState } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { 
  PhoneIcon, EnvelopeIcon, UserGroupIcon, ClipboardDocumentListIcon,
  DocumentTextIcon, CheckCircleIcon, TrashIcon, ClockIcon, CalendarIcon, UserIcon
} from '@heroicons/react/24/outline';
import { updateActivityStatus, deleteActivity } from '../../services/activityService';

const getTypeConfig = (type) => {
  const configs = {
    call: { icon: PhoneIcon, bgColor: 'bg-blue-100', iconColor: 'text-blue-600', labelKey: 'activities.call' },
    email: { icon: EnvelopeIcon, bgColor: 'bg-cyan-100', iconColor: 'text-cyan-600', labelKey: 'activities.email' },
    meeting: { icon: UserGroupIcon, bgColor: 'bg-yellow-100', iconColor: 'text-yellow-600', labelKey: 'activities.meeting' },
    task: { icon: ClipboardDocumentListIcon, bgColor: 'bg-red-100', iconColor: 'text-red-600', labelKey: 'activities.task' },
    note: { icon: DocumentTextIcon, bgColor: 'bg-gray-100', iconColor: 'text-gray-600', labelKey: 'activities.note' },
  };
  return configs[type] || configs.note;
};

const getStatusBadge = (status) => {
  const badges = {
    pending: { labelKey: 'status.pending', bgColor: 'bg-yellow-100', textColor: 'text-yellow-800' },
    in_progress: { labelKey: 'status.in_progress', bgColor: 'bg-sky-100', textColor: 'text-sky-800' },
    completed: { labelKey: 'status.completed', bgColor: 'bg-green-100', textColor: 'text-green-800' },
    cancelled: { labelKey: 'status.cancelled', bgColor: 'bg-red-100', textColor: 'text-red-800' },
  };
  return badges[status] || badges.pending;
};

const ActivityCard = ({ activity, onUpdate }) => {
  const { t, formatDateTime } = useSettings();
  const [status, setStatus] = useState(activity.status);
  const [loading, setLoading] = useState(false);
  const TypeIcon = getTypeConfig(activity.type).icon;
  const typeConfig = getTypeConfig(activity.type);
  const statusBadge = getStatusBadge(status);

  const handleComplete = async () => {
    if (status === 'completed') return;
    setLoading(true);
    try {
      await updateActivityStatus(activity.id, 'completed');
      setStatus('completed');
      onUpdate();
    } catch (error) {
      console.error('Error updating status:', error);
      alert(t('activities.update_error'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(t('activities.delete_confirm'))) return;
    setLoading(true);
    try {
      await deleteActivity(activity.id);
      onUpdate();
    } catch (error) {
      console.error('Error deleting activity:', error);
      alert(t('activities.delete_error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-start space-x-3">
      <div className={`relative px-1 ${typeConfig.bgColor} rounded-full`}>
        <div className="flex h-8 w-8 items-center justify-center rounded-full ring-8 ring-white">
          <TypeIcon className={`h-5 w-5 ${typeConfig.iconColor}`} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-sm font-medium text-gray-900">{t(typeConfig.labelKey)}</span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge.bgColor} ${statusBadge.textColor}`}>
                  {t(statusBadge.labelKey)}
                </span>
                {activity.priority === 'high' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {t('priority.high')}
                  </span>
                )}
                {activity.priority === 'medium' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                    {t('priority.medium')}
                  </span>
                )}
                {activity.priority === 'low' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                    {t('priority.low')}
                  </span>
                )}
              </div>
              
              {activity.subject && (
                <h4 className="text-base font-semibold text-gray-900 mb-1">{activity.subject}</h4>
              )}
              
              {activity.description && (
                <p className="text-sm text-gray-600 mb-3">{activity.description}</p>
              )}
              
              <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                {(activity.assigned_to?.name || activity.user?.name) && (
                  <span className="inline-flex items-center"><UserIcon className="h-3 w-3 mr-1" />{activity.assigned_to?.name || activity.user?.name}</span>
                )}
                <span className="inline-flex items-center"><CalendarIcon className="h-3 w-3 mr-1" />{formatDateTime(activity.created_at)}</span>
                {activity.due_date && (
                  <span className="inline-flex items-center"><ClockIcon className="h-3 w-3 mr-1" />{t('activities.deadline')}: {formatDateTime(activity.due_date)}</span>
                )}
                {activity.reminder && (
                  <span className="inline-flex items-center"><ClockIcon className="h-3 w-3 mr-1" />{t('activities.reminder')}: {activity.reminder === '30_minutes' ? t('activities.reminder.30min') : activity.reminder === '1_hour' ? t('activities.reminder.1hour') : t('activities.reminder.1day')}</span>
                )}
              </div>
            </div>
            
            <div className="flex gap-2 ml-4">
              {status === 'pending' && (
                <button onClick={handleComplete} disabled={loading} className="text-green-600 hover:text-green-800 transition p-1" title={t('activities.mark_completed')}>
                  <CheckCircleIcon className="h-5 w-5" />
                </button>
              )}
              <button onClick={handleDelete} disabled={loading} className="text-red-600 hover:text-red-800 transition p-1" title={t('common.delete')}>
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityCard;