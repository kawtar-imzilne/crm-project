import { useState } from 'react';
import { Edit2, Trash2, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { OBJECTIVE_TYPES, calculateProgress, getObjectiveStatus, formatObjectiveValue } from '../../constants/objectiveConfig';
import ObjectiveStatusBadge from './ObjectiveStatusBadge';
import ObjectiveProgressBar from './ObjectiveProgressBar';

export default function ObjectivesTable({ 
  objectives, 
  loading, 
  onView, 
  onEdit, 
  onDelete,
  searchTerm = '',
  typeFilter = null,
  sortBy = 'created_at'
}) {
  const { t } = useSettings();
  const [sortDirection, setSortDirection] = useState('desc');
  const [hoveredRow, setHoveredRow] = useState(null);

  // Filtrer et trier
  let filtered = objectives.filter(obj => {
    const matchesSearch = obj.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (obj.description && obj.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = !typeFilter || obj.type === typeFilter;
    return matchesSearch && matchesType;
  });

  filtered = filtered.sort((a, b) => {
    let compareValue;
    
    switch(sortBy) {
      case 'title':
        compareValue = a.title.localeCompare(b.title);
        break;
      case 'progress':
        const progressA = calculateProgress(a.current_amount, a.target_amount);
        const progressB = calculateProgress(b.current_amount, b.target_amount);
        compareValue = progressA - progressB;
        break;
      case 'target':
        compareValue = a.target_amount - b.target_amount;
        break;
      case 'end_date':
        compareValue = new Date(a.end_date) - new Date(b.end_date);
        break;
      default:
        compareValue = new Date(b.created_at) - new Date(a.created_at);
    }
    
    return sortDirection === 'asc' ? compareValue : -compareValue;
  });

  if (loading) {
    return (
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="animate-pulse space-y-4 p-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-12 text-center">
        <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
          <Eye className="h-8 w-8 text-gray-300" />
        </div>
        <p className="text-gray-500 font-medium">
          {searchTerm || typeFilter ? t('objectives.no_objectives') : t('objectives.no_objectives_created')}
        </p>
        <p className="text-sm text-gray-400 mt-1">
          {searchTerm || typeFilter 
            ? t('objectives.try_different_search') 
            : t('objectives.create_first')}
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-white/10 bg-gradient-to-r from-gray-50/50 to-white">
            <tr>
              <th className="px-6 py-4 text-left font-semibold text-gray-700">
                <button 
                  onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                  className="flex items-center gap-2 hover:text-gray-900 transition-colors"
                >
                  {t('objectives.name')}
                  {sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
              </th>
              <th className="px-6 py-4 text-left font-semibold text-gray-700">{t('common.type')}</th>
              <th className="px-6 py-4 text-left font-semibold text-gray-700">{t('objectives.period')}</th>
              <th className="px-6 py-4 text-right font-semibold text-gray-700">{t('objectives.target')}</th>
              <th className="px-6 py-4 text-right font-semibold text-gray-700">{t('objectives.actual')}</th>
              <th className="px-6 py-4 text-center font-semibold text-gray-700">{t('objectives.progress')}</th>
              <th className="px-6 py-4 text-center font-semibold text-gray-700">{t('common.status')}</th>
              <th className="px-6 py-4 text-center font-semibold text-gray-700">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filtered.map((objective) => {
              const typeConfig = OBJECTIVE_TYPES[objective.type];
              const progress = calculateProgress(objective.current_amount, objective.target_amount);
              const status = getObjectiveStatus(objective);
              const Icon = typeConfig?.icon;

              return (
                <tr
                  key={objective.id}
                  onMouseEnter={() => setHoveredRow(objective.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                  className="hover:bg-white/50 transition-colors duration-200 cursor-pointer"
                  onClick={() => onView(objective)}
                >
                  {/* Titre */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="h-10 w-10 rounded-lg flex items-center justify-center shadow-md"
                        style={{ backgroundColor: typeConfig?.bgColor }}
                      >
                        {Icon && <Icon className="h-5 w-5" style={{ color: typeConfig?.textColor }} />}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{objective.title}</p>
                        {objective.description && (
                          <p className="text-xs text-gray-500 line-clamp-1">{objective.description}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Type */}
                  <td className="px-6 py-4">
                    <div 
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
                      style={{ 
                        backgroundColor: typeConfig?.bgColor,
                        color: typeConfig?.textColor 
                      }}
                    >
                      {typeConfig?.title}
                    </div>
                  </td>

                  {/* Période */}
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <span>{new Date(objective.start_date).toLocaleDateString('fr-FR')}</span>
                      <span className="text-gray-400">→</span>
                      <span>{new Date(objective.end_date).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </td>

                  {/* Cible */}
                  <td className="px-6 py-4 text-right">
                    <p className="font-semibold text-gray-900">
                      {formatObjectiveValue(objective.type, objective.target_amount)}
                    </p>
                  </td>

                  {/* Réalisé */}
                  <td className="px-6 py-4 text-right">
                    <p className="font-semibold" style={{ color: typeConfig?.realizedColor }}>
                      {formatObjectiveValue(objective.type, objective.current_amount)}
                    </p>
                  </td>

                  {/* Progression */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-20">
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r transition-all duration-300`}
                            style={{ 
                              width: `${Math.min(progress, 100)}%`,
                              background: `linear-gradient(to right, ${typeConfig?.realizedColor}, ${typeConfig?.color})`
                            }}
                          />
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-900 w-8 text-right">
                        {progress}%
                      </span>
                    </div>
                  </td>

                  {/* Statut */}
                  <td className="px-6 py-4 text-center">
                    <ObjectiveStatusBadge status={status} compact />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className={`flex items-center justify-center gap-2 transition-opacity duration-200 ${
                      hoveredRow === objective.id ? 'opacity-100' : 'opacity-0'
                    }`}>
                      <button
                        onClick={(e) => { e.stopPropagation(); onEdit(objective); }}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                        title={t('common.edit')}
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(objective); }}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                        title={t('common.delete')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer avec résumé */}
      <div className="px-6 py-4 border-t border-white/10 bg-gradient-to-r from-gray-50/30 to-white text-sm text-gray-600">
        {t('common.showing')} <span className="font-semibold text-gray-900">{filtered.length}</span> {t('objectives.objective_count', { count: filtered.length })}
        {searchTerm && <span> • {t('common.search')}: "{searchTerm}"</span>}
        {typeFilter && <span> • {t('common.type')}: {OBJECTIVE_TYPES[typeFilter]?.title}</span>}
      </div>
    </div>
  );
}
