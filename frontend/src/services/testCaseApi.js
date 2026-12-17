import apiClient from "./apiClient";

export const getProblemTestCases = async (problemId) => (await apiClient.get(`/problems/${problemId}/test-cases`)).data;
export const createProblemTestCase = async (problemId, data) => (await apiClient.post(`/problems/${problemId}/test-cases`, data)).data;
export const updateProblemTestCase = async (problemId, testCaseId, data) => (await apiClient.put(`/problems/${problemId}/test-cases/${testCaseId}`, data)).data;
export const deleteProblemTestCase = async (problemId, testCaseId) => (await apiClient.delete(`/problems/${problemId}/test-cases/${testCaseId}`)).data;
