import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptor pour ajouter le token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ============ Activities CRUD ============

export const getActivities = async (filter = 'all') => {
  try {
    const response = await api.get('/activities', { params: { filter } });
    return response.data.data || response.data;
  } catch (error) {
    console.error('Error fetching activities:', error);
    throw error;
  }
};

export const getActivityStats = async () => {
  try {
    const response = await api.get('/activities/stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching stats:', error);
    return {
      total: 0,
      completed_tasks: 0,
      planned_meetings: 0,
      calls: 0,
      emails: 0,
      meetings: 0,
      tasks: 0,
      notes: 0,
    };
  }
};

export const createActivity = async (data) => {
  const response = await api.post('/activities', data);
  return response.data;
};

export const updateActivityStatus = async (id, status) => {
  const response = await api.put(`/activities/${id}/status`, { status });
  return response.data;
};

export const deleteActivity = async (id) => {
  const response = await api.delete(`/activities/${id}`);
  return response.data;
};

export const getLeadActivities = async (leadId) => {
  const response = await api.get(`/leads/${leadId}/activities`);
  return response.data;
};

export const getPendingTasks = async (filter = 'all') => {
  try {
    const response = await api.get('/activities/pending', { params: { filter } });
    return response.data;
  } catch (error) {
    console.error('Error fetching pending tasks:', error);
    return [];
  }
};

export const getCalendarEvents = async () => {
  try {
    const response = await api.get('/activities/calendar-events');
    return response.data;
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    return [];
  }
};

// Zid had l fonction f service dialek
export const getUpcomingDeadlines = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);
    
    // Fin d semain (samedi 23:59)
    const endOfWeek = new Date(today);
    const dayOfWeek = today.getDay(); // 0 = dimanche, 1 = lundi...
    const daysUntilSaturday = dayOfWeek === 0 ? 6 : 6 - dayOfWeek;
    endOfWeek.setDate(today.getDate() + daysUntilSaturday);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const response = await api.get('/activities', {
      params: {
        status: 'pending',
        due_date_from: today.toISOString(),
        due_date_to: endOfWeek.toISOString()
      }
    });
    
    const activities = response.data || [];
    
    const todayActivities = activities.filter(activity => {
      const dueDate = new Date(activity.due_date);
      return dueDate >= today && dueDate <= endOfToday;
    });
    
    const thisWeekActivities = activities.filter(activity => {
      const dueDate = new Date(activity.due_date);
      return dueDate > endOfToday && dueDate <= endOfWeek;
    });
    
    // Tri par date
    todayActivities.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    thisWeekActivities.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    
    return {
      today: todayActivities,
      thisWeek: thisWeekActivities
    };
  } catch (error) {
    console.error('Error fetching deadlines:', error);
    return { today: [], thisWeek: [] };
  }
};