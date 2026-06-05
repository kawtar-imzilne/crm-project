import api from "./api";

export const getObjectiveTypes = () => api.get("/objective-types");
export const getAllObjectiveTypes = () => api.get("/objective-types/all");
export const createObjectiveType = (data) => api.post("/objective-types", data);
export const updateObjectiveType = (id, data) => api.put(`/objective-types/${id}`, data);
export const deleteObjectiveType = (id) => api.delete(`/objective-types/${id}`);
