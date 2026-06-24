import { useState, useEffect } from "react";
import {
  Search,
  X,
  Loader2,
  User,
  Users,
  Check,
  MessageSquare,
} from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import api from "../../services/api";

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

export default function NewMessageModal({ onClose, onSelect }) {
  const { t } = useSettings();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [mode, setMode] = useState("select");

  useEffect(() => {
    api
      .get("/messaging/users")
      .then((res) => {
        setUsers(Array.isArray(res.data) ? res.data : res.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleUser = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q)
    );
  });

  const handleSubmit = () => {
    if (selectedIds.length === 0) return;

    if (selectedIds.length === 1) {
      onSelect({ user_ids: selectedIds });
    } else {
      setMode("group_name");
    }
  };

  const handleGroupCreate = () => {
    onSelect({
      user_ids: selectedIds,
      name: groupName.trim() || "Groupe",
    });
  };

  if (mode === "group_name") {
    return (
      <div className="fixed inset-0 bg-black/60 dark:bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-colors duration-300">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t('messaging.group_name')}
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
            >
              <X size={18} />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100/50 dark:bg-slate-800/50">
              <Users size={16} className="text-gray-500 dark:text-slate-400 shrink-0" />
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder={t('messaging.group_name_optional')}
                className="flex-1 bg-transparent text-gray-800 dark:text-slate-200 text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none"
                autoFocus
              />
            </div>
            <p className="text-xs text-gray-400 dark:text-slate-500">
              {t('messaging.participants_count', { count: selectedIds.length })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMode("select")}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 text-sm hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
              >
                {t('common.back')}
              </button>
              <button
                onClick={handleGroupCreate}
                className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
              >
                {t('messaging.create_group')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 dark:bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-colors duration-300">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {selectedIds.length > 1 ? (
              <Users size={18} className="text-blue-400" />
            ) : (
              <MessageSquare size={18} className="text-blue-400" />
            )}
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {selectedIds.length > 1
                ? t('messaging.create_group_count', { count: selectedIds.length })
                : t('messaging.new_conversation')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 border-b border-gray-200 dark:border-slate-800">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('messaging.search_user')}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              autoFocus
            />
          </div>
        </div>

        <div className="max-h-64 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 text-gray-500 dark:text-slate-400 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-gray-400 dark:text-slate-500">
              <User size={32} className="opacity-50 mb-2" />
              <p className="text-sm">{t('messaging.no_users_found')}</p>
            </div>
          ) : (
            filtered.map((u) => {
              const isSelected = selectedIds.includes(u.id);
              return (
                <button
                  key={u.id}
                  onClick={() => toggleUser(u.id)}
                  className={`w-full flex items-center gap-3 p-3.5 border-b border-gray-200 dark:border-slate-800/50 transition-all duration-200 text-left ${
                    isSelected
                      ? "bg-blue-600/10"
                      : "hover:bg-gray-200 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarColor(
                      u.id
                    )} flex items-center justify-center text-white text-sm font-semibold shrink-0`}
                  >
                    {getInitials(u.name)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800 dark:text-slate-200">
                      {u.name}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-slate-500">{u.email}</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-blue-500 border-blue-500"
                        : "border-gray-300 dark:border-slate-600"
                    }`}
                  >
                    {isSelected && <Check size={12} className="text-white" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-slate-800">
          <button
            onClick={handleSubmit}
            disabled={selectedIds.length === 0}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
          >
            {selectedIds.length === 0
              ? t('messaging.select_user')
              : selectedIds.length === 1
              ? t('messaging.start_conversation')
              : t('messaging.create_group_count', { count: selectedIds.length })}
          </button>
        </div>
      </div>
    </div>
  );
}
