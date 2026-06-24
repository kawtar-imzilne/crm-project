import { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageSquare,
  Loader2,
  Trash2,
  Users,
  UserPlus,
  UserMinus,
  Settings,
  X,
  Phone,
  Video,
} from "lucide-react";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import CallIncomingModal from "./CallIncomingModal";
import CallActiveOverlay from "./CallActiveOverlay";
import {
  getMessages,
  sendMessage,
  markConversationRead,
  markMessageRead,
  deleteConversation,
  addParticipants,
  removeParticipant,
  updateConversation,
} from "../../services/messageService";
import echo from "../../echo";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import useCall from "../../hooks/useCall";
import { playMessageSound } from "../../utils/notificationSound";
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

export default function ChatWindow({ conversation, onMessageSent, onDelete }) {
  const { user } = useAuth();
  const { t } = useSettings();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [editName, setEditName] = useState("");
  const messagesEndRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const {
    callState,
    incomingCall,
    localStream,
    remoteStream,
    isMuted,
    isVideoOff,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo,
  } = useCall();

  const scrollToBottom = (smooth = true) => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: smooth ? "smooth" : "auto",
      });
    }, 100);
  };

  const fetchMessages = useCallback(
    async (pageNum = 1, append = false) => {
      if (!conversation) return;
      setLoading(true);
      try {
        const res = await getMessages(conversation.id, { page: pageNum });
        const data = res.data.data || [];
        const pagination = res.data.pagination;
        setHasMore(pagination?.current_page < pagination?.last_page);
        if (append) {
          setMessages((prev) => [...data.reverse(), ...prev]);
        } else {
          setMessages(data.reverse());
          scrollToBottom(false);
        }
        setPage(pageNum);
      } catch {
        console.error("Failed to load messages");
      } finally {
        setLoading(false);
      }
    },
    [conversation]
  );

  useEffect(() => {
    if (conversation) {
      setMessages([]);
      setPage(1);
      setHasMore(true);
      setShowSettings(false);
      fetchMessages(1);
      markConversationRead(conversation.id);
    }
  }, [conversation?.id]);

  useEffect(() => {
    if (!conversation) return;

    const channel = echo.private(`conversations.${conversation.id}`);

    channel.listen(".MessageSent", (e) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === e.id)) return prev;
        return [...prev, e];
      });
      if (e.sender_id !== user?.id) {
        scrollToBottom();
        playMessageSound();
        markConversationRead(conversation.id);
        markMessageRead(conversation.id, e.id);
      }
    });

    channel.listen(".MessageStatusUpdated", (e) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === e.id ? { ...m, status: e.status } : m))
      );
    });

    return () => {
      channel.stopListening(".MessageSent");
      channel.stopListening(".MessageStatusUpdated");
      echo.leave(`conversations.${conversation.id}`);
    };
  }, [conversation?.id]);

  const handleSend = async (payload) => {
    if (!conversation) return;
    try {
      const data = typeof payload === "string" ? { message: payload } : payload;
      const res = await sendMessage(conversation.id, data);
      const msg = res.data.data;
      setMessages((prev) => [...prev, msg]);
      scrollToBottom();
      onMessageSent?.(msg);
    } catch {
      console.error("Failed to send message");
    }
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (el && el.scrollTop === 0 && hasMore && !loading) {
      fetchMessages(page + 1, true);
    }
  };

  const handleDeleteConversation = async () => {
    if (!confirm(t('messaging.confirm_hide'))) return;
    try {
      await deleteConversation(conversation.id);
      onDelete?.(conversation.id);
    } catch {
      console.error("Failed to hide conversation");
    }
  };

  const handleAddUsers = async () => {
    const ids = allUsers
      .filter(
        (u) =>
          u.id !== user?.id &&
          !conversation.participants?.some((p) => p.id === u.id)
      )
      .map((u) => u.id);
    if (ids.length === 0) return;
    try {
      await addParticipants(conversation.id, { user_ids: ids });
      setShowSettings(false);
    } catch {
      console.error("Failed to add users");
    }
  };

  const handleRemoveUser = async (userId) => {
    if (!confirm(t('messaging.confirm_remove_user'))) return;
    try {
      await removeParticipant(conversation.id, { user_id: userId });
    } catch {
      console.error("Failed to remove user");
    }
  };

  const handleUpdateName = async () => {
    if (!editName.trim()) return;
    try {
      await updateConversation(conversation.id, { name: editName.trim() });
      setShowSettings(false);
    } catch {
      console.error("Failed to update group name");
    }
  };

  const loadUsers = () => {
    api
      .get("/users")
      .then((res) => {
        const data = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];
        setAllUsers(data);
      })
      .catch(() => {});
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <MessageSquare size={36} className="text-gray-300 dark:text-slate-600" />
          </div>
            <p className="text-gray-400 dark:text-slate-500 text-sm">
            {t('messaging.select_conversation')}
          </p>
          <p className="text-gray-300 dark:text-slate-600 text-xs mt-1">
            {t('messaging.or_start_new')}
          </p>
        </div>
      </div>
    );
  }

  const isGroup = conversation.type === "group";
  const isCreator = conversation.is_creator;

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-slate-800 bg-gray-100/50 dark:bg-slate-900/50 dark:backdrop-blur-sm transition-colors duration-200">
        <div
          className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarColor(
            isGroup ? conversation.id : conversation.participant?.id || 0
          )} flex items-center justify-center text-white text-sm font-semibold shrink-0`}
        >
          {isGroup ? (
            <Users size={16} />
          ) : (
            getInitials(conversation.participant?.name)
          )}
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200">
            {isGroup
              ? conversation.name || t('messaging.group')
              : conversation.participant?.name || t('messaging.user')}
          </h3>
          <p className="text-xs text-gray-400 dark:text-slate-500">
            {isGroup
              ? t('messaging.participants_count', { count: conversation.participants?.length || 0 })
              : t('messaging.online')}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {!isGroup && conversation.participant && (
            <>
              <button
                onClick={() =>
                  startCall(conversation.participant.id, "audio")
                }
                disabled={callState !== "idle"}
                className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                title={t('messaging.call_audio')}
              >
                <Phone size={16} />
              </button>
              <button
                onClick={() =>
                  startCall(conversation.participant.id, "video")
                }
                disabled={callState !== "idle"}
                className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                title={t('messaging.call_video')}
              >
                <Video size={16} />
              </button>
            </>
          )}
          {(isGroup || isCreator) && (
            <button
              onClick={() => {
                setEditName(conversation.name || "");
                loadUsers();
                setShowSettings(true);
              }}
              className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
              title={t('messaging.group_settings')}
            >
              <Settings size={16} />
            </button>
          )}
          <button
            onClick={handleDeleteConversation}
            className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title={t('messaging.hide_conversation')}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-1"
      >
        {loading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 text-gray-500 dark:text-slate-400 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 dark:text-slate-500">
            <p className="text-sm">{t('messaging.no_messages')}</p>
          </div>
        ) : (
          <>
            {hasMore && (
              <div className="text-center pb-2">
                <button
                  onClick={() => fetchMessages(page + 1, true)}
                  disabled={loading}
                  className="text-xs text-blue-400 hover:text-blue-300 disabled:text-gray-300 dark:disabled:text-slate-600 transition-colors"
                >
                  {loading ? t('common.loading') : t('common.more')}
                </button>
              </div>
            )}
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwn={msg.sender_id === user?.id}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <MessageInput onSend={handleSend} disabled={!conversation} />

      <CallIncomingModal
        incomingCall={incomingCall}
        onAccept={acceptCall}
        onReject={rejectCall}
      />

      {(callState === "calling" ||
        callState === "ringing" ||
        callState === "connecting" ||
        callState === "connected") && (
        <CallActiveOverlay
          callState={callState}
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          localStream={localStream}
          remoteStream={remoteStream}
          onEndCall={endCall}
          onToggleMute={toggleMute}
          onToggleVideo={toggleVideo}
          calleeName={conversation?.participant?.name}
        />
      )}

      {showSettings && isGroup && (
        <div className="fixed inset-0 bg-black/60 dark:bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-colors duration-300">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {t('messaging.group_settings')}
              </h3>
              <button
                onClick={() => setShowSettings(false)}
              className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {isCreator && (
                <>
                  <div>
                    <label className="text-xs text-gray-400 dark:text-slate-500 mb-1 block">
                      {t('messaging.group_name')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                      <button
                        onClick={handleUpdateName}
                        className="px-3 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm"
                      >
                        {t('common.save')}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-400 dark:text-slate-500 mb-1 block">
                      {t('messaging.add_participants')}
                    </label>
                    <button
                      onClick={handleAddUsers}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-gray-300 dark:border-slate-600 text-gray-500 dark:text-slate-400 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-400 transition-all text-sm"
                    >
                      <UserPlus size={14} />
                      {t('messaging.add_all_users')}
                    </button>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs text-gray-400 dark:text-slate-500 mb-2 block">
                  {t('messaging.participants')} ({conversation.participants?.length || 0})
                </label>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {conversation.participants?.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 p-2 rounded-lg bg-gray-100/50 dark:bg-slate-800/50"
                    >
                      <div
                        className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarColor(
                          p.id
                        )} flex items-center justify-center text-white text-xs font-semibold shrink-0`}
                      >
                        {getInitials(p.name)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-800 dark:text-slate-200">{p.name}</p>
                      </div>
                      {isCreator && p.id !== user?.id && (
                        <button
                          onClick={() => handleRemoveUser(p.id)}
                          className="p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        >
                          <UserMinus size={14} />
                        </button>
                      )}
                      {p.id === user?.id && (
                        <span className="text-xs text-gray-400 dark:text-slate-500">{t('messaging.you')}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
