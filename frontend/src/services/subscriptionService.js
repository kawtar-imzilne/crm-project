import api from './api';

/**
 * Service API pour les abonnements
 * Gère les opérations CRUD et les items d'abonnement
 */

// ============ Abonnements ============

export const getSubscriptions = (params) => api.get('/subscriptions', { params });

export const getSubscription = (id) => api.get(`/subscriptions/${id}`);

/**
 * Créer un nouvel abonnement avec items
 * @param {Object} data - { client_id, items: [{product_id, quantity, unit_price, metadata}], type, status, start_date, end_date }
 */
export const createSubscription = (data) => api.post('/subscriptions', data);

/**
 * Mettre à jour un abonnement
 * @param {number} id - ID de l'abonnement
 * @param {Object} data - Données à mettre à jour
 */
export const updateSubscription = (id, data) => api.put(`/subscriptions/${id}`, data);

/**
 * Mettre à jour partiellement un abonnement (PATCH)
 */
export const patchSubscription = (id, data) => api.patch(`/subscriptions/${id}`, data);

export const deleteSubscription = (id) => api.delete(`/subscriptions/${id}`);

// ============ Items d'abonnement ============

/**
 * Ajouter un item à un abonnement
 */
export const addSubscriptionItem = (subscriptionId, itemData) =>
  api.post(`/subscriptions/${subscriptionId}/items`, itemData);

/**
 * Mettre à jour un item d'abonnement
 */
export const updateSubscriptionItem = (subscriptionId, itemId, itemData) =>
  api.put(`/subscriptions/${subscriptionId}/items/${itemId}`, itemData);

/**
 * Supprimer un item d'abonnement
 */
export const removeSubscriptionItem = (subscriptionId, itemId) =>
  api.delete(`/subscriptions/${subscriptionId}/items/${itemId}`);

/**
 * Récupérer les items d'un abonnement
 */
export const getSubscriptionItems = (subscriptionId) =>
  api.get(`/subscriptions/${subscriptionId}/items`);

// ============ Factures générées ============

/**
 * Générer une facture pour un abonnement
 */
export const generateInvoiceForSubscription = (subscriptionId) =>
  api.post(`/subscriptions/${subscriptionId}/generate-invoice`);

/**
 * Récupérer les factures liées à un abonnement
 */
export const getSubscriptionInvoices = (subscriptionId, params) =>
  api.get(`/subscriptions/${subscriptionId}/invoices`, { params });

// ============ Opérations avancées ============

/**
 * Obtenir un aperçu du coût total avant création
 */
export const previewSubscriptionCost = (data) =>
  api.post('/subscriptions/preview-cost', data);

/**
 * Renouveler un abonnement (créer une nouvelle période)
 */
export const renewSubscription = (subscriptionId) =>
  api.post(`/subscriptions/${subscriptionId}/renew`);

/**
 * Annuler un abonnement
 */
export const cancelSubscription = (subscriptionId, reason = '') =>
  api.post(`/subscriptions/${subscriptionId}/cancel`, { reason });

/**
 * Obtenir les statistiques d'un abonnement
 */
export const getSubscriptionStats = (subscriptionId) =>
  api.get(`/subscriptions/${subscriptionId}/stats`);
