import api from './api';

export const getNotifications = (params = {}) => api.get('/notifications', { params });
export const markAsRead = (id) => api.post(`/notifications/read/${id}`);
export const markAllAsRead = () => api.post('/notifications/read-all');
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);