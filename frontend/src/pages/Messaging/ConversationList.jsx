import { useState } from "react";
import {
  Search,
  Plus,
  MessageSquare,
  Loader2,
  Trash2,
  Users,
} from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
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

function formatLastSeen(dateStr, t) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return t('messaging.just_now');
  if (diffMin < 60) return t('messaging.min_ago', { count: diffMin });
  if (diffHours < 24) return t('messaging.hours_ago', { count: diffHours });
  if (diffDays < 7) return t('messaging.days_ago', { count: diffDays });
  return date.toLocaleDateString();
}

export default function ConversationList({
  conversations,
  activeId,
  onSelect,
  onNew,
  loading,
  onDelete,
  onlineUsers = {},
}) {
  const { t, formatTime } = useSettings();
  const [search, setSearch] = useState("");

  const filtered = conversations.filter((conv) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const name = conv.type === "group" ? conv.name : conv.participant?.name;
    return (name || "").toLowerCase().includes(q);
  });

  const handleDelete = async (e, convId) => {
    e.stopPropagation();
    if (!confirm(t('messaging.confirm_hide'))) return;
    try {
      await deleteConversation(convId);
      onDelete?.(convId);
    } catch {
      console.error("Failed to hide conversation");
    }
  };

  const getOnlineStatus = (conv) => {
    if (conv.type === "group") return null;
    const pid = conv.participant?.id;
    if (!pid) return null;
    return onlineUsers[pid];
  };

  return (
    <div className="w-96 border-r border-gray-200 dark:border-slate-800 flex flex-col bg-gray-100/50 dark:bg-slate-900/50 transition-colors duration-300">
      <div className="p-4 border-b border-gray-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('messaging.title')}</h2>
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
            placeholder={t('messaging.search')}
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
            <p className="text-sm">{t('messaging.no_conversations')}</p>
            <button
              onClick={onNew}
              className="mt-3 text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              {t('messaging.start_conversation')}
            </button>
          </div>
        ) : (
          filtered.map((conv) => {
            const isGroup = conv.type === "group";
            const displayName = isGroup
              ? conv.name || t('messaging.group')
              : conv.participant?.name || t('messaging.user');
            const isActive = conv.id === activeId;
            const status = getOnlineStatus(conv);
            const isOnline = status?.is_online;
            const lastSeen = status ? formatLastSeen(status.last_seen_at, t) : "";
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
                  <div className="relative shrink-0">
                    <div
                      className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarColor(
                        isGroup ? conv.id : conv.participant?.id || 0
                      )} flex items-center justify-center text-white text-sm font-semibold`}
                    >
                      {isGroup ? (
                        <Users size={16} />
                      ) : (
                        getInitials(conv.participant?.name)
                      )}
                    </div>
                    {!isGroup && isOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-800 dark:text-slate-200 truncate">
                        {displayName}
                      </span>
                      {conv.last_message && (
                        <span className="text-xs text-gray-400 dark:text-slate-500 shrink-0">
                          {formatTime(conv.last_message.created_at)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate flex-1">
                        {conv.last_message?.message || t('messaging.no_messages')}
                      </p>
                      {conv.unread_count > 0 && (
                        <span className="shrink-0 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                    {!isGroup && !isOnline && lastSeen && (
                      <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-0.5">
                        {t('messaging.last_seen')}: {lastSeen}
                      </p>
                    )}
                    {!isGroup && isOnline && (
                      <p className="text-[10px] text-emerald-500 mt-0.5">
                        {t('messaging.online')}
                      </p>
                    )}
                  </div>
                </button>
                <button
                  onClick={(e) => handleDelete(e, conv.id)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
                  title={t('messaging.hide_conversation')}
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
