import React, { useState, useEffect } from 'react';
import { ClockIcon, CalendarIcon, ExclamationTriangleIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const UpcomingDeadlinesForLead = ({ leadId, activities, onActivityComplete }) => {
  const [todayActivities, setTodayActivities] = useState([]);
  const [weekActivities, setWeekActivities] = useState([]);

  useEffect(() => {
    if (activities && activities.length > 0) {
      filterDeadlines(activities);
    }
  }, [activities]);

  const filterDeadlines = (allActivities) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);
    
    // Fin d semain (samedi 23:59)
    const endOfWeek = new Date(today);
    const dayOfWeek = today.getDay();
    const daysUntilSaturday = dayOfWeek === 0 ? 6 : 6 - dayOfWeek;
    endOfWeek.setDate(today.getDate() + daysUntilSaturday);
    endOfWeek.setHours(23, 59, 59, 999);
    
    // Filter pending activities with due_date
    const pendingWithDueDate = allActivities.filter(activity => 
      activity.status === 'pending' && 
      activity.due_date &&
      activity.lead_id === leadId
    );
    
    const todayItems = pendingWithDueDate.filter(activity => {
      const dueDate = new Date(activity.due_date);
      return dueDate >= today && dueDate <= endOfToday;
    });
    
    const weekItems = pendingWithDueDate.filter(activity => {
      const dueDate = new Date(activity.due_date);
      return dueDate > endOfToday && dueDate <= endOfWeek;
    });
    
    // Sort by date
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
      call: 'Appel',
      email: 'Email',
      meeting: 'Réunion',
      task: 'Tâche',
      note: 'Note',
      reunion: 'Réunion',
      appel: 'Appel'
    };
    return labels[type] || type;
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handleComplete = (activity) => {
    if (onActivityComplete) {
      onActivityComplete(activity.id);
    }
  };

  const hasDeadlines = todayActivities.length > 0 || weekActivities.length > 0;

  if (!hasDeadlines) {
    return null; // Ma tban walo ila makaynch échéances
  }

  return (
    <div className="bg-white rounded-xl shadow-sm mb-6">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-white rounded-t-xl">
        <h3 className="text-md font-semibold text-gray-900 flex items-center">
          <ClockIcon className="h-5 w-5 mr-2 text-indigo-600" />
          Prochaines échéances – À ne pas manquer
          <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
            {todayActivities.length + weekActivities.length}
          </span>
        </h3>
      </div>
      
      <div className="p-4">
        {/* Aujourd'hui */}
        {todayActivities.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <h4 className="text-xs font-semibold text-red-600 uppercase tracking-wide">
                Aujourd'hui – {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
              </h4>
            </div>
            <div className="space-y-2">
              {todayActivities.map(activity => (
                <div 
                  key={activity.id} 
                  className="p-3 rounded-lg bg-red-50 border-l-4 border-red-500 hover:bg-red-100 transition cursor-pointer"
                  onClick={() => handleComplete(activity)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-base">{getTypeIcon(activity.type)}</span>
                        <span className="text-sm font-medium text-gray-900">
                          {getTypeLabel(activity.type)}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          <ExclamationTriangleIcon className="h-3 w-3 mr-0.5" />
                          Urgent
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-xs text-gray-600 mt-1">{activity.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-500">
                        <span className="flex items-center">
                          <CalendarIcon className="h-3 w-3 mr-1" />
                          {formatTime(activity.due_date)}
                        </span>
                      </div>
                    </div>
                    <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cette semaine */}
        {weekActivities.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
              <h4 className="text-xs font-semibold text-orange-600 uppercase tracking-wide">
                Cette semaine
              </h4>
            </div>
            <div className="space-y-2">
              {weekActivities.map(activity => {
                const dayDate = new Date(activity.due_date);
                const dayName = dayDate.toLocaleDateString('fr-FR', { weekday: 'short' });
                const dayNum = dayDate.getDate();
                
                return (
                  <div 
                    key={activity.id} 
                    className="p-3 rounded-lg bg-gray-50 border-l-2 border-orange-300 hover:bg-gray-100 transition cursor-pointer"
                    onClick={() => handleComplete(activity)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{getTypeIcon(activity.type)}</span>
                          <span className="text-sm font-medium text-gray-900">
                            {getTypeLabel(activity.type)}
                          </span>
                          <span className="text-xs text-orange-500">
                            {dayName} {dayNum}
                          </span>
                        </div>
                        {activity.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-1">{activity.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-400">
                          <span className="flex items-center">
                            <CalendarIcon className="h-3 w-3 mr-1" />
                            {formatTime(activity.due_date)}
                          </span>
                        </div>
                      </div>
                      <ChevronRightIcon className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Small reminder */}
        <div className="mt-3 pt-2 border-t border-gray-100 text-xs text-center text-gray-400">
          ⚡ Cliquez sur une activité pour la marquer terminée
        </div>
      </div>
    </div>
  );
};

export default UpcomingDeadlinesForLead;