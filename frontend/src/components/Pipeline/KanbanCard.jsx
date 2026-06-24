import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, User, Mail, Phone, Clock, Flame, Zap, ThumbsDown, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';

const KanbanCard = ({ lead, isOverlay = false }) => {
  const { t } = useSettings();
    const navigate = useNavigate();

    const INTEREST_TAGS = {
      high: {
        label: t('lead_detail.very_interested'),
        icon: Flame,
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200'
      },
      medium: {
        label: t('lead_detail.moderate_interest'),
        icon: Zap,
        color: 'text-amber-600',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200'
      },
      low: {
        label: t('lead_detail.low_interest'),
        icon: ThumbsDown,
        color: 'text-gray-500',
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200'
      }
    };

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useDraggable({
        id: lead.id.toString(),
        disabled: isOverlay
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 50 : 'auto'
    };

    const getPriorityColor = (priority) => {
        const colors = {
            low: { bgColor: 'bg-green-100', textColor: 'text-green-800', darkBgColor: 'dark:bg-green-900/40', darkTextColor: 'dark:text-green-300' },
            medium: { bgColor: 'bg-yellow-100', textColor: 'text-yellow-800', darkBgColor: 'dark:bg-yellow-900/40', darkTextColor: 'dark:text-yellow-300' },
            high: { bgColor: 'bg-red-100', textColor: 'text-red-800', darkBgColor: 'dark:bg-red-900/40', darkTextColor: 'dark:text-red-300' }
        };
        return colors[priority] || colors.medium;
    };

    const getPriorityText = (priority) => {
        const texts = {
            low: t('priority.low'),
            medium: t('priority.medium'),
            high: t('priority.high')
        };
        return texts[priority] || t('priority.medium');
    };

    // Récupérer l'étiquette d'intérêt
    const getInterestTag = () => {
        const interestLevel = lead.interest_level || lead.interestLevel;
        if (!interestLevel) return null;
        return INTEREST_TAGS[interestLevel];
    };

    const interestTag = getInterestTag();

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`rounded-3xl bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md touch-none dark:bg-slate-800/40 dark:border dark:border-slate-700/50 ${isDragging ? 'opacity-60' : 'opacity-100'} ${isOverlay ? 'pointer-events-none' : 'cursor-pointer'}`}
            onClick={(e) => {
                if (isDragging) return;
                navigate(`/leads/${lead.id}`);
            }}
            data-draggable-id={lead.id.toString()}
        >
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                    <div 
                        {...listeners} 
                        {...attributes} 
                        className="cursor-grab touch-none flex h-9 w-9 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-slate-700/50 dark:text-slate-400 dark:hover:bg-slate-600/50"
                        onMouseDown={(e) => e.stopPropagation()}
                        data-handle
                    >
                        <GripVertical size={16} />
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{lead.name}</h4>
                        {lead.city && (
                            <p className="text-xs text-gray-500 dark:text-slate-400">{lead.city}</p>
                        )}
                    </div>
                </div>
                                {(() => {
                    const pc = getPriorityColor(lead.priority);
                    return (
                        <span className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold ${pc.bgColor} ${pc.textColor} ${pc.darkBgColor || ''} ${pc.darkTextColor || ''}`}>
                            {getPriorityText(lead.priority)}
                        </span>
                    );
                })()}
            </div>

            {/* Étiquette d'intérêt - s'affiche automatiquement si présente */}
            {interestTag && (
                <div className="mb-3">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${interestTag.bgColor} ${interestTag.color} border ${interestTag.borderColor}`}>
                        <interestTag.icon className="w-3.5 h-3.5" />
                        {interestTag.label}
                    </div>
                </div>
            )}

            <div className="space-y-2 text-sm text-gray-600 dark:text-slate-300">
                {lead.contact_name && (
                    <div className="flex items-center gap-2">
<User size={14} className="text-gray-400 dark:text-slate-500" />
                         <span>{lead.contact_name}</span>
                    </div>
                )}
                {lead.contact_email && (
                    <div className="flex items-center gap-2">
                        <Mail size={14} className="text-gray-400 dark:text-slate-500" />
                        <span className="truncate">{lead.contact_email}</span>
                    </div>
                )}
                {lead.phone && (
                    <div className="flex items-center gap-2">
                        <Phone size={14} className="text-gray-400 dark:text-slate-500" />
                        <span>{lead.phone}</span>
                    </div>
                )}
            </div>

            <div className="mt-4 border-t border-gray-200 pt-3 text-xs text-gray-500 flex items-center justify-between dark:border-slate-700/50 dark:text-slate-400">
                <span>{new Date(lead.created_at).toLocaleDateString()}</span>
                <span className="inline-flex items-center gap-1 text-gray-400 dark:text-slate-500">
                    <Clock size={12} />
                    {t('kanban.updated')}
                </span>
            </div>
        </div>
    );
};

export default KanbanCard;