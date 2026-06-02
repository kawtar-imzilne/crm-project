import { useState } from "react";
import {
  Search,
  Plus,
  MessageSquare,
  Loader2,
  Trash2,
  Users,
} from "lucide-react";
import { deleteConversation } from "../../services/messageService";

const avatarColors = [
  "from-blue-600 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-purple-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-red-600",
  "from-cyan-500 to-blue-600",
];

function getAvatarColor(id) {
  return avatarColors[id % avatarColors.length];
}

function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ConversationList({
  conversations,
  activeId,
  onSelect,
  onNew,
  loading,
  onDelete,
}) {
  const [search, setSearch] = useState("");

  const filtered = conversations.filter((conv) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const name = conv.type === "group" ? conv.name : conv.participant?.name;
    return (name || "").toLowerCase().includes(q);
  });

  const handleDelete = async (e, convId) => {
    e.stopPropagation();
    if (!confirm("Hide this conversation?")) return;
    try {
      await deleteConversation(convId);
      onDelete?.(convId);
    } catch {
      console.error("Failed to hide conversation");
    }
  };

  return (
    <div className="w-96 border-r border-gray-200 dark:border-slate-800 flex flex-col bg-gray-100/50 dark:bg-slate-900/50 transition-colors duration-300">
      <div className="p-4 border-b border-gray-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Messages</h2>
          <button
            onClick={onNew}
            className="p-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
          >
            <Plus size={18} />
          </button>
        </div>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="w-6 h-6 text-gray-500 dark:text-slate-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400 dark:text-slate-500">
            <MessageSquare size={40} className="mb-3 opacity-50" />
            <p className="text-sm">Aucune conversation</p>
            <button
              onClick={onNew}
              className="mt-3 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              Démarrer une discussion
            </button>
          </div>
        ) : (
          filtered.map((conv) => {
            const isGroup = conv.type === "group";
            const displayName = isGroup
              ? conv.name || "Groupe"
              : conv.participant?.name || "Utilisateur";
            const isActive = conv.id === activeId;
            return (
              <div
                key={conv.id}
                className="group relative"
              >
                <button
                  onClick={() => onSelect(conv)}
                  className={`w-full flex items-center gap-3 p-3 border-b border-gray-200 dark:border-slate-800/50 transition-all duration-200 hover:bg-gray-200 dark:hover:bg-slate-800/50 ${
                    isActive
                      ? "bg-gray-100/80 dark:bg-slate-800/80 border-l-2 border-l-blue-500"
                      : ""
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarColor(
                      isGroup ? conv.id : conv.participant?.id || 0
                    )} flex items-center justify-center text-white text-sm font-semibold shrink-0`}
                  >
                    {isGroup ? (
                      <Users size={16} />
                    ) : (
                      getInitials(conv.participant?.name)
                    )}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-800 dark:text-slate-200 truncate">
                        {displayName}
                      </span>
                      {conv.last_message && (
                        <span className="text-xs text-gray-400 dark:text-slate-500 shrink-0">
                          {new Date(
                            conv.last_message.created_at
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate flex-1">
                        {conv.last_message?.message || "Aucun message"}
                      </p>
                      {conv.unread_count > 0 && (
                        <span className="shrink-0 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
                <button
                  onClick={(e) => handleDelete(e, conv.id)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                  title="Hide conversation"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
