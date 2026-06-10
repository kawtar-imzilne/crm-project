import api from "./api";

export const getUnreadCount = async () => {
  try {
    const response = await api.get("/conversations/unread-count");
    return response;
  } catch (error) {
    console.error("Erreur getUnreadCount :", error);
    return { data: { unread_count: 0 } };
  }
};

export const getConversations = async (params) => {
  try {
    const response = await api.get("/conversations", { params });
    return response;
  } catch (error) {
    console.error("Erreur getConversations :", error);
    return { data: { data: [] } };
  }
};

export const getConversation = async (id) => {
  try {
    return await api.get(`/conversations/${id}`);
  } catch (error) {
    console.error(`Erreur getConversation(${id}) :`, error);
    throw error;
  }
};

export const createConversation = async (data) => {
  try {
    return await api.post("/conversations", data);
  } catch (error) {
    console.error("Erreur createConversation :", error);
    throw error;
  }
};

export const updateConversation = async (id, data) => {
  try {
    return await api.put(`/conversations/${id}`, data);
  } catch (error) {
    console.error(`Erreur updateConversation(${id}) :`, error);
    throw error;
  }
};

export const deleteConversation = async (id) => {
  try {
    return await api.delete(`/conversations/${id}`);
  } catch (error) {
    console.error(`Erreur deleteConversation(${id}) :`, error);
    throw error;
  }
};

export const getMessages = async (conversationId, params) => {
  try {
    return await api.get(`/conversations/${conversationId}/messages`, { params });
  } catch (error) {
    console.error(`Erreur getMessages(${conversationId}) :`, error);
    throw error;
  }
};

export const sendMessage = async (conversationId, data) => {
  try {
    if (data instanceof FormData) {
      return await api.post(`/conversations/${conversationId}/messages`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    return await api.post(`/conversations/${conversationId}/messages`, data);
  } catch (error) {
    console.error(`Erreur sendMessage(${conversationId}) :`, error);
    throw error;
  }
};

export const markConversationRead = async (conversationId) => {
  try {
    return await api.patch(`/conversations/${conversationId}/read`);
  } catch (error) {
    console.error(`Erreur markConversationRead(${conversationId}) :`, error);
    throw error;
  }
};

export const markMessageRead = async (conversationId, messageId) => {
  try {
    return await api.patch(`/conversations/${conversationId}/messages/${messageId}/read`);
  } catch (error) {
    console.error(`Erreur markMessageRead(${conversationId}, ${messageId}) :`, error);
    throw error;
  }
};

export const addParticipants = async (conversationId, data) => {
  try {
    return await api.post(`/conversations/${conversationId}/participants`, data);
  } catch (error) {
    console.error(`Erreur addParticipants(${conversationId}) :`, error);
    throw error;
  }
};

export const removeParticipant = async (conversationId, data) => {
  try {
    return await api.delete(`/conversations/${conversationId}/participants`, { data });
  } catch (error) {
    console.error(`Erreur removeParticipant(${conversationId}) :`, error);
    throw error;
  }
};