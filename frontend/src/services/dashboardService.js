import api from "./api";

export const getDashboardStats = () => api.get("/dashboard/stats");
export const getTeamMembers = () => api.get("/dashboard/team");
export const getTeamMemberReport = (id) => api.get(`/dashboard/team/${id}`);
