// components/Pipeline/KanbanColumn.jsx
import { useDroppable } from '@dnd-kit/core';
import KanbanCard from './KanbanCard';
import { useSettings } from '../../context/SettingsContext';
import { PlusIcon } from '@heroicons/react/24/outline'; // Optionnel: icône plus élégante

const KanbanColumn = ({ id, title, leads, onLeadUpdate, onAddLead }) => {
  const { t } = useSettings();
    const { setNodeRef, isOver } = useDroppable({ id: id.toString() });

    const leadCount = leads.length;

    return (
        <div
            ref={setNodeRef}
            className={`
                group relative flex min-h-[520px] w-80 flex-col rounded-xl 
                bg-gradient-to-b from-gray-50 to-gray-100/80 dark:from-slate-800/50 dark:to-slate-900/50 
                shadow-sm transition-all duration-200 ease-out
                ${isOver 
                    ? 'ring-2 ring-indigo-400 ring-offset-2 shadow-md scale-[1.02]' 
                    : 'hover:shadow-md border border-gray-200/80 dark:border-slate-700/50'
                }
            `}
            data-droppable-id={id.toString()}
        >
            {/* En-tête de colonne */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                    <h3 className="text-sm font-semibold tracking-tight text-gray-800 dark:text-white">
                        {title}
                    </h3>
                </div>
                
                <div className="flex items-center gap-2">
                    {/* Badge de compteur moderne */}
                    <div className="flex h-6 min-w-[1.75rem] items-center justify-center rounded-full bg-white/80 px-2 text-xs font-mono font-semibold text-gray-700 shadow-sm backdrop-blur-sm border border-gray-200/50 dark:bg-slate-700/50 dark:text-slate-300 dark:border-slate-600/50">
                        {leadCount}
                    </div>
                    
                    {/* Menu d'options (pour future extension) */}
                    <button className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-200/50 hover:text-gray-600 dark:text-slate-400 dark:hover:bg-slate-700/30 dark:hover:text-slate-300">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Liste des leads avec scroll personnalisé */}
            <div className="flex-1 space-y-2 overflow-y-auto px-2 pb-2 custom-scrollbar">
                {leadCount > 0 ? (
                    leads.map((lead, index) => (
                        <div
                            key={lead.id}
                            className="animate-in fade-in slide-in-from-top-2 duration-200"
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <KanbanCard
                                lead={lead}
                                onUpdate={onLeadUpdate}
                            />
                        </div>
                    ))
                ) : (
                    <div className="flex h-32 flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-white/40 p-4 text-center transition-all group-hover:border-gray-300 dark:border-slate-600/50 dark:bg-slate-800/20 dark:group-hover:border-slate-500/50">
                        <svg className="mx-auto h-8 w-8 text-gray-300 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                        </svg>
                        <p className="mt-2 text-xs font-medium text-gray-400 dark:text-slate-400">
                            {t('kanban.no_lead')}
                        </p>
                        <p className="text-[11px] text-gray-300 dark:text-slate-500">
                            {t('kanban.drag_hint')}
                        </p>
                    </div>
                )}
            </div>

            {/* Bouton d'ajout amélioré */}
            <div className="p-3 pt-2">
                <button
                    onClick={onAddLead}
                    className="
                        group/btn relative w-full overflow-hidden rounded-xl
bg-white/80 px-4 py-2.5 text-sm font-semibold text-indigo-600
                         shadow-sm backdrop-blur-sm transition-all duration-200
                         hover:bg-indigo-50 hover:shadow-md hover:text-indigo-700
                         active:scale-95
                         border border-indigo-200/50 dark:bg-slate-700/50 dark:text-indigo-400 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-300 dark:border-indigo-700/40
                        flex items-center justify-center gap-2
                    "
                >
                    <PlusIcon className="h-4 w-4 transition-transform group-hover/btn:rotate-90 duration-200" />
                    <span>{t('kanban.add_card')}</span>
                </button>
            </div>
        </div>
    );
};

export default KanbanColumn;

// Ajoutez ces styles globaux pour le scroll personnalisé
// (dans votre fichier CSS principal ou un module CSS)
/*
.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.05);
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.3);
}
*/