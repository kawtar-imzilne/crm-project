import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { ClockIcon, CalendarIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { getPendingTasks, updateActivityStatus } from '../../services/activityService';

const PendingTasks = () => {
  const { t, formatDate } = useSettings();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const data = await getPendingTasks(filter);
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id) => {
    try {
      await updateActivityStatus(id, 'completed');
      fetchTasks();
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('activities.pending_tasks')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('activities.manage_tasks')}</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          {['all', 'overdue', 'today', 'upcoming'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === type
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {type === 'all' && t('activities.all')}
              {type === 'overdue' && t('activities.overdue')}
              {type === 'today' && t('activities.today')}
              {type === 'upcoming' && t('activities.upcoming')}
            </button>
          ))}
        </div>

        {/* Tasks List */}
        <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-200">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircleIcon className="h-12 w-12 mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500">{t('activities.no_pending_tasks')}</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="p-4 hover:bg-gray-50 transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">
                        {task.type === 'call' && '📞'}
                        {task.type === 'email' && '✉️'}
                        {task.type === 'meeting' && '👥'}
                        {task.type === 'task' && '✅'}
                        {task.type === 'note' && '📝'}
                      </span>
                      <h3 className="text-sm font-medium text-gray-900">
                        {task.subject || task.type}
                      </h3>
                      {task.priority === 'high' && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {t('priority.high')}
                        </span>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                    )}
                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                      {task.lead && (
                        <span className="inline-flex items-center">
                          📋 {t('activities.lead')}: {task.lead.name}
                        </span>
                      )}
                      {task.due_date && (
                        <span className="inline-flex items-center">
                          <CalendarIcon className="h-3 w-3 mr-1" />
                          {t('activities.deadline')}: {formatDate(task.due_date)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleComplete(task.id)}
                    className="ml-4 text-green-600 hover:text-green-800 transition"
                    title={t('activities.mark_completed')}
                  >
                    <CheckCircleIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PendingTasks;