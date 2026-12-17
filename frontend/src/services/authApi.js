import apiClient from "./apiClient";

export const signupUser = async (userData) => (await apiClient.post("/auth/signup", userData)).data;
export const loginUser = async (credentials) => (await apiClient.post("/auth/login", credentials)).data;
export const logoutUser = async () => (await apiClient.post("/auth/logout")).data;
export const getCurrentUser = async () => (await apiClient.get("/auth/me")).data;
