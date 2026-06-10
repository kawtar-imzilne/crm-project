import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { Clock, Calendar, AlertTriangle, CheckCircle } from 'lucide-react';

const UpcomingDeadlinesForLead = ({ leadId, activities, onActivityComplete }) => {
  const { t, formatTime } = useSettings();
  const [todayActivities, setTodayActivities] = useState([]);
  const [weekActivities, setWeekActivities] = useState([]);

  useEffect(() => {
    if (activities && activities.length > 0) {
      filterDeadlines(activities);
    } else {
      setTodayActivities([]);
      setWeekActivities([]);
    }
  }, [activities, leadId]);

  const filterDeadlines = (allActivities) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);
    
    const endOfWeek = new Date(today);
    const dayOfWeek = today.getDay();
    const daysUntilSaturday = dayOfWeek === 0 ? 6 : 6 - dayOfWeek;
    endOfWeek.setDate(today.getDate() + daysUntilSaturday);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const pendingWithDueDate = allActivities.filter(activity => 
      activity.status === 'pending' && 
      activity.due_date
    );
    
    const todayItems = pendingWithDueDate.filter(activity => {
      const dueDate = new Date(activity.due_date);
      return dueDate >= today && dueDate <= endOfToday;
    });
    
    const weekItems = pendingWithDueDate.filter(activity => {
      const dueDate = new Date(activity.due_date);
      return dueDate > endOfToday && dueDate <= endOfWeek;
    });
    
    todayItems.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    weekItems.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    
    setTodayActivities(todayItems);
    setWeekActivities(weekItems);
  };

  const getTypeIcon = (type) => {
    const icons = { 
      call: '📞', 
      email: '✉️', 
      meeting: '👥', 
      task: '✅', 
      note: '📝',
      reunion: '👥',
      appel: '📞'
    };
    return icons[type] || '📌';
  };

  const getTypeLabel = (type) => {
    const labels = {
      call: t('activities.call'),
      email: t('activities.email'),
      meeting: t('activities.meeting'),
      task: t('activities.task'),
      note: t('activities.note'),
      reunion: t('activities.meeting'),
      appel: t('activities.call')
    };
    return labels[type] || type;
  };

  if (todayActivities.length === 0 && weekActivities.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-md mb-6 border border-gray-100 overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-orange-50 to-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-600" />
            <h3 className="text-md font-bold text-gray-900">
              ⏰ {t('activities.upcoming_deadlines')}
            </h3>
          </div>
          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
            {todayActivities.length + weekActivities.length}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-1 ml-7">
          {t('activities.must_do')}
        </p>
      </div>
      
      <div className="p-4 max-h-[400px] overflow-y-auto">
        {todayActivities.length > 0 && (
          <div className="mb-5">
            <div className="flex items-center gap-2 mb-2 pb-1 border-b border-red-100">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <h4 className="text-xs font-bold text-red-600 uppercase tracking-wide">
                🔴 {t('activities.today')}
              </h4>
            </div>
            <div className="space-y-2">
              {todayActivities.map(activity => (
                <div 
                  key={activity.id} 
                  className="p-3 rounded-lg bg-red-50 border-l-4 border-red-500 hover:bg-red-100 transition cursor-pointer"
                  onClick={() => onActivityComplete && onActivityComplete(activity.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-lg">{getTypeIcon(activity.type)}</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {getTypeLabel(activity.type)}
                        </span>
                        <span className="text-xs bg-red-200 text-red-700 px-1.5 py-0.5 rounded">{t('priority.urgent')}</span>
                      </div>
                      {activity.description && (
                        <p className="text-xs text-gray-700 mt-1">{activity.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                        {formatTime(activity.due_date)}
                      </div>
                    </div>
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 ml-2 opacity-60 hover:opacity-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {weekActivities.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2 pb-1 border-b border-orange-100">
              <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
              <h4 className="text-xs font-bold text-orange-600 uppercase tracking-wide">
                🟠 {t('activities.this_week')}
              </h4>
            </div>
            <div className="space-y-2">
              {weekActivities.map(activity => {
                const dayDate = new Date(activity.due_date);
                const dayName = dayDate.toLocaleDateString('fr-FR', { weekday: 'short' });
                return (
                  <div 
                    key={activity.id} 
                    className="p-3 rounded-lg bg-orange-50 border-l-2 border-orange-300 hover:bg-orange-100 transition cursor-pointer"
                    onClick={() => onActivityComplete && onActivityComplete(activity.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-lg">{getTypeIcon(activity.type)}</span>
                          <span className="text-sm font-medium text-gray-900">
                            {getTypeLabel(activity.type)}
                          </span>
                          <span className="text-xs text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded">
                            {dayName}
                          </span>
                        </div>
                        {activity.description && (
                          <p className="text-xs text-gray-600 mt-1">{activity.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                          <Calendar className="w-3 h-3" />
                          {formatTime(activity.due_date)}
                        </div>
                      </div>
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 ml-2 opacity-50 hover:opacity-100" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpcomingDeadlinesForLead;