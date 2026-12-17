import apiClient from "./apiClient";

export const getMyProfile = async () => (await apiClient.get("/profile/me")).data.profile;
