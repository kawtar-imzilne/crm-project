import api from "./api";

export const getObjectives = (params = {}) => api.get("/objectives", { params });
export const getObjective = (id) => api.get(`/objectives/${id}`);
export const createObjective = (payload) => api.post("/objectives", payload);
export const updateObjective = (id, payload) => api.put(`/objectives/${id}`, payload);
export const deleteObjective = (id) => api.delete(`/objectives/${id}`);
export const getObjectiveStats = (params = {}) => api.get("/objectives/stats", { params });
export const getObjectiveEvolution = (params = {}) => api.get("/objectives/evolution", { params });
export const getObjectiveData = (id, params = {}) => api.get(`/objectives/${id}/data`, { params });
export const getObjectiveContributions = (id) => api.get(`/objectives/${id}/contributions`);
export const refreshAllObjectives = () => api.post("/objectives/refresh-all");

// Récupérer tous les objectifs
export const getAllObjectives = async (params = {}) => {
  try {
    return await api.get("/objectives", { params });
  } catch (error) {
    console.error("Erreur getAllObjectives:", error);
    throw error;
  }
};

// Récupérer les détails d'un objectif spécifique
export const getObjectiveDetails = async (id) => {
  try {
    return await api.get(`/objectives/${id}`);
  } catch (error) {
    console.error("Erreur getObjectiveDetails:", error);
    throw error;
  };
};
  // Rafraîchir un seul objectif spécifique
export const refreshSingleObjective = async (id) => {
  try {
    return await api.post(`/objectives/${id}/refresh`);
  } catch (error) {
    console.error("Erreur refreshSingleObjective:", error);
    throw error;
  }
};
export const getDashboardStats = (params) => {
  return api.get('/dashboard/stats', { params });
};