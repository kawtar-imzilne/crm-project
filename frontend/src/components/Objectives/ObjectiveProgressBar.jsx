import { getProgressColor, getProgressLabel } from '../../constants/objectiveConfig';

export default function ObjectiveProgressBar({ progress, showLabel = true, size = 'md', animated = true }) {
  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3',
  };

  const progressColor = getProgressColor(progress);
  const label = getProgressLabel(progress);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div className={`${sizeClasses[size]} w-full bg-gray-100 rounded-full overflow-hidden`}>
          <div
            className={`h-full rounded-full bg-gradient-to-r ${progressColor} ${
              animated ? 'transition-all duration-700' : ''
            }`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <span className="ml-3 text-sm font-semibold text-gray-900 whitespace-nowrap">
          {progress}%
        </span>
      </div>
      {showLabel && (
        <p className={`text-xs font-medium ${
          progress >= 80 ? 'text-emerald-600' :
          progress >= 50 ? 'text-amber-600' :
          'text-red-600'
        }`}>
          {label}
        </p>
      )}
    </div>
  );
}
