import api from './api';

export const getKpiSummary = (params) => api.get('/analytics/kpi-summary', { params });

export const getRevenueEvolution = (params) => api.get('/analytics/revenue-evolution', { params });

export const getSubscriptionGrowth = (params) => api.get('/analytics/subscription-growth', { params });

export const getInvoiceStatusDistribution = (params) => api.get('/analytics/invoice-status-distribution', { params });

export const getPaymentMethodsDistribution = (params) => api.get('/analytics/payment-methods-distribution', { params });

export const getSubscriptionTypesDistribution = (params) => api.get('/analytics/subscription-types-distribution', { params });

export const getRevenueByCustomer = (params) => api.get('/analytics/revenue-by-customer', { params });
