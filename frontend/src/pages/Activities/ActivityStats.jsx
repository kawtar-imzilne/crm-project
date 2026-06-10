import React from 'react';
import { useSettings } from '../../context/SettingsContext';
import { ChartBarIcon, CheckCircleIcon, CalendarIcon, PhoneIcon } from '@heroicons/react/24/outline';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
  </div>
);

const ActivityStats = ({ stats }) => {
  const { t } = useSettings();
  const cards = [
    { title: t('activities.stats_total'), value: stats.total || 0, icon: ChartBarIcon, color: 'bg-indigo-500' },
    { title: t('activities.stats_completed'), value: stats.completed_tasks || 0, icon: CheckCircleIcon, color: 'bg-green-500' },
    { title: t('activities.stats_meetings'), value: stats.planned_meetings || 0, icon: CalendarIcon, color: 'bg-yellow-500' },
    { title: t('activities.stats_calls'), value: stats.calls || 0, icon: PhoneIcon, color: 'bg-blue-500' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, index) => (
        <StatCard key={index} {...card} />
      ))}
    </div>
  );
};

export default ActivityStats;