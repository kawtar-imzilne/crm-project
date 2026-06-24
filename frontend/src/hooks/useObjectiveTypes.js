import { useState, useEffect, useCallback } from 'react';
import { getObjectiveTypes } from '../services/objectiveTypeService';
import {
  CircleDollarSign, Users, TrendingUp, CalendarDays,
  UserPlus, Phone, Target, Activity, Star, Award
} from 'lucide-react';
import { OBJECTIVE_TYPES as FALLBACK_TYPES } from '../constants/objectiveConfig';

const ICON_MAP = {
  CircleDollarSign, Users, TrendingUp, CalendarDays,
  UserPlus, Phone, Target, Activity, Star, Award,
};

function buildTypeConfig(apiType) {
  const color = apiType.color || '#3B82F6';
  return {
    id: apiType.key,
    key: apiType.key,
    title: apiType.name,
    color,
    bgColor: `${color}1F`,
    textColor: color,
    icon: ICON_MAP[apiType.icon] || Target,
    unit: apiType.unit || '',
    targetColor: '#F59E0B',
    realizedColor: color,
    gradientFrom: color,
    gradientTo: color + '88',
    glowColor: `${color}40`,
    gradient: 'from-blue-400 to-blue-500',
    shadow: 'shadow-blue-200',
    bgGradient: 'from-blue-50 to-blue-100/30',
  };
}

export default function useObjectiveTypes() {
  const [types, setTypes] = useState(FALLBACK_TYPES);
  const [loading, setLoading] = useState(true);

  const fetchTypes = useCallback(() => {
    setLoading(true);
    getObjectiveTypes()
      .then((res) => {
        const list = res.data?.data || [];
        if (list.length > 0) {
          const mapped = {};
          list.forEach((t) => {
            mapped[t.key] = buildTypeConfig(t);
          });
          setTypes(mapped);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchTypes();
    window.addEventListener('objectiveTypesChanged', fetchTypes);
    return () => window.removeEventListener('objectiveTypesChanged', fetchTypes);
  }, [fetchTypes]);

  return { types, loading };
}
