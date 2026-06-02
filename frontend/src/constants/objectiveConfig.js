import { CircleDollarSign, Users, CalendarDays } from 'lucide-react';

export const OBJECTIVE_TYPES = {
  revenue: {
    id: 'revenue',
    title: 'Chiffre d\'affaires',
    color: '#10B981',
    bgColor: 'rgba(16, 185, 129, 0.12)',
    textColor: '#047857',
    icon: CircleDollarSign,
    unit: 'MAD',
    targetColor: '#F59E0B',
    realizedColor: '#10B981',
    gradientFrom: '#10B981',
    gradientTo: '#34D399',
    glowColor: 'rgba(16, 185, 129, 0.25)',
    gradient: 'from-emerald-400 to-emerald-500',
    shadow: 'shadow-emerald-200',
    bgGradient: 'from-emerald-50 to-emerald-100/30',
  },
  leads: {
    id: 'leads',
    title: 'Leads convertis',
    color: '#3B82F6',
    bgColor: 'rgba(59, 130, 246, 0.12)',
    textColor: '#1D4ED8',
    icon: Users,
    unit: 'Leads',
    targetColor: '#F59E0B',
    realizedColor: '#3B82F6',
    gradientFrom: '#3B82F6',
    gradientTo: '#60A5FA',
    glowColor: 'rgba(59, 130, 246, 0.25)',
    gradient: 'from-blue-400 to-blue-500',
    shadow: 'shadow-blue-200',
    bgGradient: 'from-blue-50 to-blue-100/30',
  },
  meetings: {
    id: 'meetings',
    title: 'Rendez-vous',
    color: '#8B5CF6',
    bgColor: 'rgba(139, 92, 246, 0.12)',
    textColor: '#6D28D9',
    icon: CalendarDays,
    unit: 'Rendez-vous',
    targetColor: '#F59E0B',
    realizedColor: '#8B5CF6',
    gradientFrom: '#8B5CF6',
    gradientTo: '#A78BFA',
    glowColor: 'rgba(139, 92, 246, 0.25)',
    gradient: 'from-purple-400 to-purple-500',
    shadow: 'shadow-purple-200',
    bgGradient: 'from-purple-50 to-purple-100/30',
  },
};

export const OBJECTIVE_STATUSES = {
  in_progress: {
    id: 'in_progress',
    label: 'En cours',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: 'Clock',
  },
  achieved: {
    id: 'achieved',
    label: 'Atteint',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    icon: 'CheckCircle',
  },
  exceeded: {
    id: 'exceeded',
    label: 'Dépassé',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    icon: 'Trophy',
  },
  late: {
    id: 'late',
    label: 'En retard',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: 'AlertTriangle',
  },
};

// Déterminer le statut d'un objectif basé sur progression et date
export const getObjectiveStatus = (objective) => {
  const progress = objective.target_amount > 0 
    ? (objective.current_amount / objective.target_amount) * 100 
    : 0;
  
  const endDate = new Date(objective.end_date);
  const today = new Date();
  const isExpired = today > endDate;
  
  if (progress >= 100) {
    return progress > 100 ? 'exceeded' : 'achieved';
  }
  
  if (isExpired && progress < 100) {
    return 'late';
  }
  
  return 'in_progress';
};

// Formatter pour afficher les valeurs
export const formatObjectiveValue = (type, value) => {
  const parsed = Number(value) || 0;
  const typeConfig = OBJECTIVE_TYPES[type];
  
  if (!typeConfig) return String(parsed);
  
  if (type === 'revenue') {
    return new Intl.NumberFormat('fr-FR').format(parsed) + ' ' + typeConfig.unit;
  }
  
  return `${parsed} ${typeConfig.unit}`;
};

// Calculer le pourcentage de progression
export const calculateProgress = (current, target) => {
  if (!target || target <= 0) return 0;
  return Math.min(Math.round((current / target) * 100), 100);
};

// Déterminer la couleur de progression
export const getProgressColor = (progress) => {
  if (progress >= 80) return 'from-emerald-400 to-emerald-500';
  if (progress >= 50) return 'from-amber-400 to-amber-500';
  return 'from-red-400 to-red-500';
};

// Déterminer le label de progression
export const getProgressLabel = (progress) => {
  if (progress >= 100) return 'Objectif atteint';
  if (progress >= 80) return 'Presque atteint';
  if (progress >= 50) return 'En cours';
  return 'À accélérer';
};
