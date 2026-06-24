import { useState, useEffect, useCallback, useRef } from "react";
import { useSettings } from "../../context/SettingsContext";
import ConversationList from "./ConversationList";
import ChatWindow from "./ChatWindow";
import NewMessageModal from "./NewMessageModal";
import { getConversations, createConversation } from "../../services/messageService";
import echo from "../../echo";
import { useAuth } from "../../context/AuthContext";
import useOnlineStatus from "../../hooks/useOnlineStatus";
import { playMessageSound } from "../../utils/notificationSound";

export default function Messaging() {
  const { user } = useAuth();
  const { t } = useSettings();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState({});
  const activeConvIdRef = useRef(null);

  useOnlineStatus();

  useEffect(() => {
    activeConvIdRef.current = activeConversation?.id;
  }, [activeConversation?.id]);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await getConversations();
      setConversations(res.data.data || []);
    } catch {
      console.error("Failed to load conversations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!user) return;

    const channel = echo.private(`user.${user.id}`);

    channel.listen(".NewMessageNotification", (e) => {
      const isActiveConv = e.conversation_id === activeConvIdRef.current;

      setConversations((prev) => {
        const existing = prev.find((c) => c.id === e.conversation_id);
        const updatedConv = {
          id: e.conversation_id,
          type: e.conversation_type,
          name: e.conversation_name,
          last_message: e.last_message,
          unread_count: existing ? (existing.unread_count || 0) + (isActiveConv ? 0 : 1) : 1,
          participant: existing?.participant || null,
          participants: existing?.participants || [],
        };

        if (existing) {
          return [
            updatedConv,
            ...prev.filter((c) => c.id !== e.conversation_id),
          ];
        }
        return [updatedConv, ...prev];
      });

      if (!isActiveConv) {
        playMessageSound();
      }
    });

    channel.listen(".UserOnlineStatus", (e) => {
      setOnlineUsers((prev) => ({
        ...prev,
        [e.user_id]: {
          is_online: e.is_online,
          last_seen_at: e.last_seen_at,
        },
      }));
    });

    return () => {
      channel.stopListening(".NewMessageNotification");
      channel.stopListening(".UserOnlineStatus");
      echo.leave(`user.${user.id}`);
    };
  }, [user]);

  const handleSelectConversation = (conv) => {
    setActiveConversation(conv);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conv.id ? { ...c, unread_count: 0 } : c
      )
    );
  };

  const handleStartConversation = async (data) => {
    try {
      const res = await createConversation(data);
      const conv = res.data.data;
      setConversations((prev) => {
        const exists = prev.find((c) => c.id === conv.id);
        return exists ? prev : [conv, ...prev];
      });
      setActiveConversation(conv);
      setShowNewModal(false);
    } catch {
      console.error("Failed to create conversation");
    }
  };

  const handleMessageSent = (message) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation?.id
          ? { ...c, last_message: message }
          : c
      )
    );
  };

  const handleDelete = (convId) => {
    setConversations((prev) => prev.filter((c) => c.id !== convId));
    if (activeConversation?.id === convId) {
      setActiveConversation(null);
    }
  };

  return (
    <div className="h-full flex bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
      <ConversationList
        conversations={conversations}
        activeId={activeConversation?.id}
        onSelect={handleSelectConversation}
        onNew={() => setShowNewModal(true)}
        loading={loading}
        onDelete={handleDelete}
        onlineUsers={onlineUsers}
      />

      <ChatWindow
        conversation={activeConversation}
        onMessageSent={handleMessageSent}
        onDelete={handleDelete}
      />

      {showNewModal && (
        <NewMessageModal
          onClose={() => setShowNewModal(false)}
          onSelect={handleStartConversation}
        />
      )}
    </div>
  );
}
