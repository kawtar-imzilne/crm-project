import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import PermissionGuard from '../../components/PermissionGuard';
import { PlusIcon } from '@heroicons/react/24/outline';
import ActivityStats from './ActivityStats';
import ActivityFilters from './ActivityFilters';
import Timeline from './Timeline';
import ActivityForm from './ActivityForm';
import UpcomingActivities from './UpcomingActivities';
import { getActivities, getActivityStats } from '../../services/activityService';

const ActivitiesPage = () => {
  const { t } = useSettings();
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed_tasks: 0,
    planned_meetings: 0,
    calls: 0,
    emails: 0,
    meetings: 0,
    tasks: 0,
    notes: 0,
  });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [upcomingActivities, setUpcomingActivities] = useState([]);

  useEffect(() => {
    fetchActivities();
    fetchStats();
    fetchUpcomingActivities();
  }, [filter]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const data = await getActivities(filter);
      setActivities(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await getActivityStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUpcomingActivities = async () => {
    try {
      const data = await getActivities('upcoming');
      setUpcomingActivities(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching upcoming activities:', error);
      setUpcomingActivities([]);
    }
  };

  const handleActivityAdded = () => {
    setShowForm(false);
    fetchActivities();
    fetchStats();
    fetchUpcomingActivities();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 transition-colors">
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('activities.title')}</h1>
              <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
                {t('activities.description')}
              </p>
            </div>
            <PermissionGuard action="create">
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                {t('activities.new')}
              </button>
            </PermissionGuard>
          </div>

          {/* Stats Cards */}
          <ActivityStats stats={stats} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content - Timeline */}
            <div className="lg:col-span-2">
              <ActivityFilters currentFilter={filter} onFilterChange={setFilter} />
              <div className="bg-white rounded-xl shadow-sm p-6 dark:bg-slate-800/40">
                <Timeline 
                  activities={activities} 
                  loading={loading}
                  onActivityUpdate={fetchActivities}
                />
              </div>
            </div>

            {/* Sidebar - Upcoming Activities */}
            <div className="lg:col-span-1">
              <UpcomingActivities 
                activities={upcomingActivities}
                onActivityUpdate={fetchUpcomingActivities}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Add Activity Modal */}
      {showForm && (
        <ActivityForm
          onClose={() => setShowForm(false)}
          onSuccess={handleActivityAdded}
        />
      )}
    </div>
  );
};

export default ActivitiesPage;