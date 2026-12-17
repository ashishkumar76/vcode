import apiClient from "./apiClient";

export const getPlatformStats = async () => (await apiClient.get("/stats")).data.stats;
