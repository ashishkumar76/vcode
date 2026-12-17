import apiClient from "./apiClient";

// Run Code: custom stdin, not judged, not saved to history.
export const runCode = async (payload) => (await apiClient.post("/submissions/run", payload)).data;
export const getRunStatus = async (id, config) => (await apiClient.get(`/submissions/${id}/status`, config)).data;

// Submit Solution: judged against every test case.
export const submitCodeForJudge = async (payload) => (await apiClient.post("/submissions/submit", payload)).data;
export const getJudgeStatus = async (id, config) => (await apiClient.get(`/submissions/${id}/judge-status`, config)).data;

export const getMySubmissions = async (params = {}) => (await apiClient.get("/submissions", { params })).data;
export const getMySubmissionById = async (id) => (await apiClient.get(`/submissions/${id}`)).data.submission;

// Run against several inputs (the Testcase console) in one request.
export const runCodeBatch = async (payload) => (await apiClient.post("/submissions/run-batch", payload)).data;
