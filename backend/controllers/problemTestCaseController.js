import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { findProblemByIdService } from "../services/problemService.js";
import {
    getProblemTestCasesService,
    createProblemTestCaseService,
    updateProblemTestCaseService,
    deleteProblemTestCaseService,
} from "../services/problemTestCaseService.js";

const requireProblem = async (problemId) => {
    const problem = await findProblemByIdService(problemId);
    if (!problem) throw ApiError.notFound("Problem not found.");
    return problem;
};

export const getProblemTestCases = asyncHandler(async (req, res) => {
    const { problemId } = req.validatedParams;
    const problem = await requireProblem(problemId);
    const testCases = await getProblemTestCasesService(problemId);
    res.status(200).json({
        success: true,
        problem: { id: problem.id, title: problem.title, slug: problem.slug },
        count: testCases.length,
        testCases,
    });
});

export const createProblemTestCase = asyncHandler(async (req, res) => {
    const { problemId } = req.validatedParams;
    await requireProblem(problemId);
    const testCase = await createProblemTestCaseService({ problemId, ...req.body });
    res.status(201).json({ success: true, message: "Test case created", testCase });
});

export const updateProblemTestCase = asyncHandler(async (req, res) => {
    const { problemId, testCaseId } = req.validatedParams;
    const testCase = await updateProblemTestCaseService({ problemId, testCaseId, data: req.body });
    res.status(200).json({ success: true, message: "Test case updated", testCase });
});

export const deleteProblemTestCase = asyncHandler(async (req, res) => {
    const { problemId, testCaseId } = req.validatedParams;
    await deleteProblemTestCaseService({ problemId, testCaseId });
    res.status(200).json({ success: true, message: "Test case deleted" });
});
