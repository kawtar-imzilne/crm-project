import api from "./api";

export const getDashboardStats = (period = "year", type = "all") => api.get("/dashboard/stats", { params: { period, type } });
export const getTeamMembers = (period = "year") => api.get("/dashboard/team", { params: { period } });
export const getTeamMemberReport = (id) => api.get(`/dashboard/team/${id}`);
