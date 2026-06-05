// src/services/ticketService.js
import api from './api';

export const ticketService = {
  // Récupérer tous les tickets
  getTickets: (params = {}) => api.get('/tickets', { params }),
  
  // Récupérer un ticket spécifique
  getTicket: (id) => api.get(`/tickets/${id}`),
  
  // Créer un ticket (par support après appel client)
  createTicket: (data) => api.post('/tickets', data),
  
  // Mettre à jour un ticket
  updateTicket: (id, data) => api.put(`/tickets/${id}`, data),
  
  // Supprimer un ticket (admin seulement)
  deleteTicket: (id) => api.delete(`/tickets/${id}`),
  
  // Envoyer la solution au client par email
  sendSolution: (id, solution) => api.post(`/tickets/${id}/send-solution`, { solution }),
  
  // Ajouter un message interne
  addMessage: (id, message) => api.post(`/tickets/${id}/messages`, { message }),
  
  // Statistiques
  getStats: () => api.get('/tickets/stats'),
};

export default ticketService;