import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Phone, Mail, Users, CheckSquare, MessageCircle, Trash2,
  Clock, CheckCircle, AlertCircle, Calendar
} from 'lucide-react';

const getTypeConfig = (type) => {
  const configs = {
    call: {
      icon: Phone,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-300',
      textColor: 'text-blue-700',
      label: '📞 Appel',
      dotColor: 'bg-blue-500'
    },
    email: {
      icon: Mail,
      bgColor: 'bg-cyan-50',
      borderColor: 'border-cyan-300',
      textColor: 'text-cyan-700',
      label: '✉️ Email',
      dotColor: 'bg-cyan-500'
    },
    meeting: {
      icon: Users,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-300',
      textColor: 'text-yellow-700',
      label: '👥 Réunion',
      dotColor: 'bg-yellow-500'
    },
    task: {
      icon: CheckSquare,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-300',
      textColor: 'text-red-700',
      label: '✅ Tâche',
      dotColor: 'bg-red-500'
    },
    note: {
      icon: MessageCircle,
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-300',
      textColor: 'text-purple-700',
      label: '📝 Note',
      dotColor: 'bg-purple-500'
    },
  };
  return configs[type] || configs.note;
};

const getStatusConfig = (status) => {
  const configs = {
    pending: {
      label: 'En attente',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      icon: Clock,
      dotColor: 'bg-yellow-400'
    },
    completed: {
      label: 'Complété',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      icon: CheckCircle,
      dotColor: 'bg-green-500'
    },
    cancelled: {
      label: 'Annulé',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-700',
      icon: AlertCircle,
      dotColor: 'bg-gray-400'
    },
  };
  return configs[status] || configs.pending;
};

const getPriorityConfig = (priority) => {
  const configs = {
    low: { label: 'Basse', color: 'text-green-600', bgColor: 'bg-green-50' },
    medium: { label: 'Moyenne', color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
    high: { label: 'Haute', color: 'text-red-600', bgColor: 'bg-red-50' },
  };
  return configs[priority] || configs.medium;
};

export default function ActivityTimeline({ activities = [], onStatusChange, onDelete }) {
  const sortedActivities = [...activities].sort((a, b) => {
    return new Date(b.created_at) - new Date(a.created_at);
  });

  const handleStatusToggle = (activity) => {
    const newStatus = activity.status === 'completed' ? 'pending' : 'completed';
    onStatusChange(activity.id, newStatus);
  };

  return (
    <div className="space-y-4">
      {sortedActivities.map((activity, index) => {
        const typeConfig = getTypeConfig(activity.type);
        const statusConfig = getStatusConfig(activity.status);
        const priorityConfig = getPriorityConfig(activity.priority);
        const TypeIcon = typeConfig.icon;
        const StatusIcon = statusConfig.icon;

        return (
          <div key={activity.id} className="relative">
            {/* Timeline line */}
            {index !== sortedActivities.length - 1 && (
              <div className="absolute left-6 top-12 w-0.5 h-12 bg-gray-200"></div>
            )}

            {/* Timeline item */}
            <div className="flex gap-4">
              {/* Timeline dot */}
              <div className="flex flex-col items-center pt-1 flex-shrink-0">
                <div className={`w-12 h-12 rounded-full ${typeConfig.bgColor} border-2 ${typeConfig.borderColor} flex items-center justify-center cursor-pointer hover:shadow-md transition`}>
                  <TypeIcon className={`w-6 h-6 ${typeConfig.textColor}`} />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 pb-2">
                <div className={`bg-gradient-to-br from-white to-gray-50 rounded-lg border-l-4 ${typeConfig.borderColor} shadow-sm hover:shadow-md transition p-4`}>
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-gray-900 text-base">
                          {activity.subject || typeConfig.label}
                        </h3>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${typeConfig.bgColor} ${typeConfig.textColor}`}>
                          <TypeIcon className="w-3 h-3" />
                          {typeConfig.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.label}
                        </span>
                        {activity.priority && (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${priorityConfig.bgColor} ${priorityConfig.color}`}>
                            {(() => {
                              const priorityEmojis = { low: '🟢', medium: '🟡', high: '🔴' };
                              return priorityEmojis[activity.priority] || '🟡';
                            })()} {priorityConfig.label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {(activity.type === 'task' || activity.type === 'call' || activity.type === 'meeting') && (
                        <button
                          onClick={() => handleStatusToggle(activity)}
                          title={activity.status === 'completed' ? 'Marquer comme en attente' : 'Marquer comme complété'}
                          className={`p-2 rounded-lg transition ${
                            activity.status === 'completed'
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onDelete(activity.id)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Description */}
                  {activity.description && (
                    <p className="text-gray-700 text-sm mb-3 leading-relaxed">{activity.description}</p>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                      {activity.due_date && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {format(new Date(activity.due_date), 'dd MMM yyyy', { locale: fr })}
                          </span>
                        </div>
                      )}
                      <span>
                        {format(new Date(activity.created_at), 'dd MMM yyyy, HH:mm', { locale: fr })}
                      </span>
                      {activity.user?.name && (
                        <span>Par {activity.user.name}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
