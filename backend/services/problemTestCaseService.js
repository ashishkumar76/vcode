import prisma from "../lib/prisma.js";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const testCaseSelect = {
    id: true,
    problemId: true,
    input: true,
    expectedOutput: true,
    isHidden: true,
    order: true,
    createdAt: true,
    _count: { select: { results: true } },
};

const shape = ({ _count, ...tc }) => ({ ...tc, usedBySubmissions: _count.results > 0 });

// Admin only: every test case, including hidden ones.
export const getProblemTestCasesService = async (problemId) => {
    const rows = await prisma.problemTestCase.findMany({ where: { problemId }, orderBy: { order: "asc" }, select: testCaseSelect });
    return rows.map(shape);
};

export const createProblemTestCaseService = async ({ problemId, input, expectedOutput, isHidden = false, order }) => {
    const count = await prisma.problemTestCase.count({ where: { problemId } });
    if (count >= env.maxTestCasesPerProblem) {
        throw ApiError.badRequest(`A problem can have at most ${env.maxTestCasesPerProblem} test cases.`);
    }

    let finalOrder = order;
    if (finalOrder === undefined) {
        const last = await prisma.problemTestCase.findFirst({ where: { problemId }, orderBy: { order: "desc" }, select: { order: true } });
        finalOrder = last ? last.order + 1 : 1;
    }

    try {
        const created = await prisma.problemTestCase.create({
            data: { problemId, input, expectedOutput, isHidden, order: finalOrder },
            select: testCaseSelect,
        });
        return shape(created);
    } catch (error) {
        if (error.code === "P2002") throw ApiError.conflict("A test case with this order already exists. Choose another order.");
        throw error;
    }
};

const findOwnedTestCase = async (problemId, testCaseId) => {
    const testCase = await prisma.problemTestCase.findFirst({ where: { id: testCaseId, problemId }, select: { id: true } });
    if (!testCase) throw ApiError.notFound("Test case not found.");
    return testCase;
};

export const updateProblemTestCaseService = async ({ problemId, testCaseId, data }) => {
    await findOwnedTestCase(problemId, testCaseId);

    try {
        const updated = await prisma.problemTestCase.update({ where: { id: testCaseId }, data, select: testCaseSelect });
        return shape(updated);
    } catch (error) {
        if (error.code === "P2002") throw ApiError.conflict("A test case with this order already exists. Choose another order.");
        throw error;
    }
};

// Test cases referenced by historical results are protected.
export const deleteProblemTestCaseService = async ({ problemId, testCaseId }) => {
    await findOwnedTestCase(problemId, testCaseId);

    const resultCount = await prisma.submissionTestResult.count({ where: { testCaseId } });
    if (resultCount > 0) {
        throw ApiError.conflict(
            "This test case is already used by submissions and cannot be deleted. You can edit it or change its visibility instead."
        );
    }

    await prisma.problemTestCase.delete({ where: { id: testCaseId } });
};
