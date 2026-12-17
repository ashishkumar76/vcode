import apiClient from "./apiClient";

const clean = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== "All"));

export const getProblems = async (params = {}) => (await apiClient.get("/problems", { params: clean(params) })).data;
export const getProblemMeta = async () => (await apiClient.get("/problems/meta")).data.meta;
export const getProblemBySlug = async (slug) => (await apiClient.get(`/problems/${encodeURIComponent(slug)}`)).data.problem;

export const createProblem = async (data) => (await apiClient.post("/problems", data)).data;
export const updateProblem = async (id, data) => (await apiClient.put(`/problems/${id}`, data)).data;
export const deleteProblem = async (id) => (await apiClient.delete(`/problems/${id}`)).data;
