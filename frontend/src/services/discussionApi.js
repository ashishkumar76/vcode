import apiClient from "./apiClient";

export const getDiscussions = async (params = {}) => (await apiClient.get("/discussions", { params })).data;
export const getDiscussion = async (id) => (await apiClient.get(`/discussions/${id}`)).data.discussion;
export const createDiscussion = async (data) => (await apiClient.post("/discussions", data)).data.discussion;
export const createReply = async (id, content) => (await apiClient.post(`/discussions/${id}/replies`, { content })).data.reply;
export const deleteDiscussion = async (id) => (await apiClient.delete(`/discussions/${id}`)).data;
export const deleteReply = async (replyId) => (await apiClient.delete(`/discussions/replies/${replyId}`)).data;
