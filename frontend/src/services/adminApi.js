import apiClient from "./apiClient";

export const getAdminDashboard = async () => (await apiClient.get("/admin/dashboard")).data.dashboard;
export const getAdminUsers = async (params = {}) => (await apiClient.get("/admin/users", { params })).data;
export const updateAdminUserStatus = async (userId, isActive) => (await apiClient.patch(`/admin/users/${userId}/status`, { isActive })).data;
export const getAdminProblems = async (params = {}) => (await apiClient.get("/admin/problems", { params })).data;
export const getAdminProblem = async (id) => (await apiClient.get(`/admin/problems/${id}`)).data.problem;
