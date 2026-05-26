// src/services/paymentService.js
import api from './api';

/**
 * Récupère la liste des paiements avec filtres
 */
export const getPayments = (params) => api.get('/payments', { params });

/**
 * Récupère le détail d'un paiement spécifique
 */
export const getPayment = (id) => api.get(`/payments/${id}`);

/**
 * Supprime un paiement
 */
export const deletePayment = (id) => api.delete(`/payments/${id}`);