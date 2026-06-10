import { useState, useEffect, useCallback } from "react";
import { useSettings } from "../../context/SettingsContext";
import ConversationList from "./ConversationList";
import ChatWindow from "./ChatWindow";
import NewMessageModal from "./NewMessageModal";
import { getConversations, createConversation } from "../../services/messageService";

export default function Messaging() {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);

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

  const handleSelectConversation = (conv) => {
    setActiveConversation(conv);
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
