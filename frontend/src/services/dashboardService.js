import api from "./api";

export const getDashboardStats = (period = "year", type = "all", dateFrom = null, dateTo = null) => {
  const params = { period, type };
  if (dateFrom) params.date_from = dateFrom;
  if (dateTo) params.date_to = dateTo;
  return api.get("/dashboard/stats", { params });
};
export const getTeamMembers = (period = "year") => api.get("/dashboard/team", { params: { period } });
export const getTeamMemberReport = (id) => api.get(`/dashboard/team/${id}`);
