import { Clock, CheckCircle2, Trophy, AlertTriangle } from 'lucide-react';
import { OBJECTIVE_STATUSES } from '../../constants/objectiveConfig';

const iconMap = {
  Clock: Clock,
  CheckCircle: CheckCircle2,
  Trophy: Trophy,
  AlertTriangle: AlertTriangle,
};

export default function ObjectiveStatusBadge({ status, compact = false }) {
  const statusConfig = OBJECTIVE_STATUSES[status] || OBJECTIVE_STATUSES.in_progress;
  const Icon = iconMap[statusConfig.icon];

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${statusConfig.bgColor} ${statusConfig.color}`}>
        {Icon && <Icon className="h-3 w-3" />}
        {statusConfig.label}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${statusConfig.bgColor} ${statusConfig.borderColor}`}>
      {Icon && <Icon className={`h-4 w-4 ${statusConfig.color}`} />}
      <span className={`text-sm font-semibold ${statusConfig.color}`}>
        {statusConfig.label}
      </span>
    </div>
  );
}
