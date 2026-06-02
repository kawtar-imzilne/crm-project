import api from "./api";

export const getUnreadCount = () =>
  api.get("/conversations/unread-count");

export const getConversations = (params) =>
  api.get("/conversations", { params });

export const getConversation = (id) => api.get(`/conversations/${id}`);

export const createConversation = (data) => api.post("/conversations", data);

export const updateConversation = (id, data) =>
  api.put(`/conversations/${id}`, data);

export const deleteConversation = (id) =>
  api.delete(`/conversations/${id}`);

export const getMessages = (conversationId, params) =>
  api.get(`/conversations/${conversationId}/messages`, { params });

export const sendMessage = (conversationId, data) => {
  if (data instanceof FormData) {
    return api.post(`/conversations/${conversationId}/messages`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }
  return api.post(`/conversations/${conversationId}/messages`, data);
};

export const markConversationRead = (conversationId) =>
  api.patch(`/conversations/${conversationId}/read`);

export const markMessageRead = (conversationId, messageId) =>
  api.patch(`/conversations/${conversationId}/messages/${messageId}/read`);

export const addParticipants = (conversationId, data) =>
  api.post(`/conversations/${conversationId}/participants`, data);

export const removeParticipant = (conversationId, data) =>
  api.delete(`/conversations/${conversationId}/participants`, { data });
