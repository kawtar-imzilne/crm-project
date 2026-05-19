// src/services/ticketService.js
import api from './api';

export const getTickets = async (params = {}) => {
  try {
    const response = await api.get('/tickets', { params });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des tickets:', error);
    throw error;
  }
};

export const getTicket = async (id) => {
  try {
    const response = await api.get(`/tickets/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erreur lors de la récupération du ticket ${id}:`, error);
    throw error;
  }
};

export const createTicket = async (ticketData) => {
  try {
    const response = await api.post('/tickets', ticketData);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la création du ticket:', error);
    throw error;
  }
};

export const updateTicket = async (id, ticketData) => {
  try {
    const response = await api.put(`/tickets/${id}`, ticketData);
    return response.data;
  } catch (error) {
    console.error(`Erreur lors de la modification du ticket ${id}:`, error);
    throw error;
  }
};

export const deleteTicket = async (id) => {
  try {
    const response = await api.delete(`/tickets/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erreur lors de la suppression du ticket ${id}:`, error);
    throw error;
  }
};

export const addTicketMessage = async (ticketId, messageData) => {
  try {
    const response = await api.post(`/tickets/${ticketId}/messages`, messageData);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de l\'ajout du message:', error);
    throw error;
  }
};

export const getTicketStats = async () => {
  try {
    const response = await api.get('/tickets/stats');
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    throw error;
  }
};

export const updateTicketStatus = async (id, status) => {
  try {
    const response = await api.patch(`/tickets/${id}/status`, { status });
    return response.data;
  } catch (error) {
    console.error(`Erreur lors du changement de statut du ticket ${id}:`, error);
    throw error;
  }
};