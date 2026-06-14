import api from "./api";

export const getUsers = () => api.get("/users");

export const getUser = (id) => api.get(`/users/${id}`);

export const createUser = (data) => api.post("/users", data);

export const updateUser = (id, data) => api.put(`/users/${id}`, data);

export const deleteUser = (id) => api.delete(`/users/${id}`);

export const updateUserRole = (id, role) => api.put(`/users/${id}/role`, { role });

// Roles & Permissions
export const getRoles = () => api.get("/roles");

export const getRolePermissions = (roleName) => api.get(`/roles/${roleName}/permissions`);

export const updateRolePermissions = (roleName, permissions) => api.put(`/roles/${roleName}/permissions`, { permissions });

export const getAllPermissions = () => api.get("/permissions/all");
