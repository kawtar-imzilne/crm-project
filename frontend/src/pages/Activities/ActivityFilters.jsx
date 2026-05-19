import React from 'react';
import { ListBulletIcon, PhoneIcon, EnvelopeIcon, UserGroupIcon, ClipboardDocumentListIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

const filters = [
  { id: 'all', label: 'Toutes', icon: ListBulletIcon, color: 'gray' },
  { id: 'call', label: 'Appels', icon: PhoneIcon, color: 'blue' },
  { id: 'email', label: 'Emails', icon: EnvelopeIcon, color: 'cyan' },
  { id: 'meeting', label: 'Réunions', icon: UserGroupIcon, color: 'yellow' },
  { id: 'task', label: 'Tâches', icon: ClipboardDocumentListIcon, color: 'red' },
  { id: 'note', label: 'Notes', icon: DocumentTextIcon, color: 'gray' },
];

const ActivityFilters = ({ currentFilter, onFilterChange }) => {
  const colorClasses = {
    gray: { active: 'bg-gray-600 text-white', inactive: 'bg-gray-100 text-gray-700 hover:bg-gray-200' },
    blue: { active: 'bg-blue-600 text-white', inactive: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
    cyan: { active: 'bg-cyan-600 text-white', inactive: 'bg-cyan-50 text-cyan-700 hover:bg-cyan-100' },
    yellow: { active: 'bg-yellow-600 text-white', inactive: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100' },
    red: { active: 'bg-red-600 text-white', inactive: 'bg-red-50 text-red-700 hover:bg-red-100' },
  };

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {filters.map((filter) => {
        const Icon = filter.icon;
        const isActive = currentFilter === filter.id;
        const className = isActive ? colorClasses[filter.color].active : colorClasses[filter.color].inactive;

        return (
          <button
            key={filter.id}
            onClick={() => onFilterChange(filter.id)}
            className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition ${className}`}
          >
            <Icon className="h-4 w-4 mr-2" />
            {filter.label}
          </button>
        );
      })}
    </div>
  );
};

export default ActivityFilters;