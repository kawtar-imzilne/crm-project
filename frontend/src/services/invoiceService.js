// src/services/invoiceService.js
import api from './api';

/**
 * Récupère la liste des factures avec filtres (statut, client, recherche)
 */
export const getInvoices = (params) => api.get('/invoices', { params });

/**
 * Récupère le détail d'une facture spécifique
 */
export const getInvoice = (id) => api.get(`/invoices/${id}`);

/**
 * Crée une nouvelle facture
 */
export const createInvoice = (data) => api.post('/invoices', data);

/**
 * Met à jour une facture existante
 */
export const updateInvoice = (id, data) => api.put(`/invoices/${id}`, data);

/**
 * Supprime une facture
 */
export const deleteInvoice = (id) => api.delete(`/invoices/${id}`);

/**
 * Enregistre un paiement pour une facture donnée
 */
export const addPayment = (invoiceId, data) => api.post(`/invoices/${invoiceId}/payments`, data);

/**
 * Télécharger le PDF d'une facture
 */
export const downloadInvoicePdf = (id) => api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });

/**
 * Envoyer une facture par email
 */
export const sendInvoiceByEmail = (id, emailData) => api.post(`/invoices/${id}/send-email`, emailData);