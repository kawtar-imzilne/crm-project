// src/services/ticketService.js
import api from './api';

const toMultipart = (data = {}) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (key === 'attachments' && Array.isArray(value)) {
      value.forEach((file) => formData.append('attachments[]', file));
      return;
    }

    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  return formData;
};

export const ticketService = {
  // Récupérer tous les tickets
  getTickets: (params = {}) => api.get('/tickets', { params }),
  getStats: () => api.get('/tickets/stats'),
  getRecentTickets: (params = {}) => api.get('/tickets/recent', { params }),
  
  // Récupérer un ticket spécifique
  getTicket: (id) => api.get(`/tickets/${id}`),
  getTimeline: (id) => api.get(`/tickets/${id}/timeline`),
  
  // Créer un ticket (par support après appel client)
  createTicket: (data) => api.post('/tickets', data),
  
  // Mettre à jour un ticket
  updateTicket: (id, data) => api.put(`/tickets/${id}`, data),
  updateStatus: (id, status) => api.patch(`/tickets/${id}/status`, { status }),
  
  // Supprimer un ticket (admin seulement)
  deleteTicket: (id) => api.delete(`/tickets/${id}`),
  
  // Répondre au client
  replyToTicket: (id, data) => api.post(`/tickets/${id}/reply`, toMultipart(data)),
  
  // Ajouter un message interne
  addMessage: (id, message) => api.post(`/tickets/${id}/messages`, { message }),
  
  // Ajouter une note interne
  addInternalNote: (id, data) => api.post(`/tickets/${id}/notes`, toMultipart(data)),

  // Ajouter des pièces jointes
  uploadAttachments: (id, formData) => api.post(`/tickets/${id}/attachments`, formData),

  // Envoyer la solution au client par email (compatibilité)
  sendSolution: (id, data) => api.post(`/tickets/${id}/send-solution`, toMultipart(data)),

  // Export PDF
  exportPdf: (id) => api.get(`/tickets/${id}/export/pdf`, { responseType: 'blob' }),

  // Catégories
  getCategories: () => api.get('/ticket-categories'),
  createCategory: (data) => api.post('/ticket-categories', data),
  updateCategory: (id, data) => api.put(`/ticket-categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/ticket-categories/${id}`),
};

export default ticketService;
