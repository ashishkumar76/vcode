import asyncHandler from "../middleware/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { findProblemByIdService } from "../services/problemService.js";
import { executeCodeService, executeBatchService, getUserExecutionStatusService } from "../services/executionService.js";
import {
    createJudgeSubmissionService,
    getUserJudgeSubmissionService,
    getUserSubmissionDetailService,
} from "../services/submissionJudgeService.js";
import { getUserSubmissionsService } from "../services/submissionService.js";

const requireProblem = async (problemId) => {
    const problem = await findProblemByIdService(problemId);
    if (!problem) throw ApiError.notFound("Problem not found.");
    return problem;
};

// POST /api/submissions/run — custom stdin, not judged, not counted.
export const runCode = asyncHandler(async (req, res) => {
    const { problemId, language, sourceCode, stdin } = req.body;
    const problem = await requireProblem(problemId);
    const run = await executeCodeService({ userId: req.user.id, problem, language, sourceCode, stdin });
    res.status(201).json({ success: true, message: "Code execution started.", submission: run });
});

// POST /api/submissions/run-batch — run against several inputs (sample cases), not counted.
export const runBatch = asyncHandler(async (req, res) => {
    const { problemId, language, sourceCode, inputs } = req.body;
    const problem = await requireProblem(problemId);
    const runs = await executeBatchService({ userId: req.user.id, problem, language, sourceCode, inputs });
    res.status(201).json({ success: true, message: "Code execution started.", runs });
});

// GET /api/submissions/:id/status — poll a run.
export const getExecutionStatus = asyncHandler(async (req, res) => {
    const run = await getUserExecutionStatusService({ id: req.validatedParams.id, userId: req.user.id });
    if (!run) throw ApiError.notFound("Execution not found.");
    res.status(200).json({ success: true, submission: run });
});

// POST /api/submissions/submit — judge against every test case.
export const submitCode = asyncHandler(async (req, res) => {
    const { problemId, language, sourceCode } = req.body;
    const problem = await requireProblem(problemId);
    const submission = await createJudgeSubmissionService({ userId: req.user.id, problem, language, sourceCode });
    res.status(201).json({ success: true, message: "Code submitted for judging.", submission });
});

// GET /api/submissions/:id/judge-status — poll a judged submission.
export const getJudgeStatus = asyncHandler(async (req, res) => {
    const submission = await getUserJudgeSubmissionService({ id: req.validatedParams.id, userId: req.user.id });
    if (!submission) throw ApiError.notFound("Submission not found.");
    res.status(200).json({ success: true, submission });
});

// GET /api/submissions — the user's judged submission history.
export const getMySubmissions = asyncHandler(async (req, res) => {
    const result = await getUserSubmissionsService({ userId: req.user.id, ...req.validatedQuery });
    res.status(200).json({ success: true, ...result });
});

// GET /api/submissions/:id — full detail of one of the user's own submissions.
export const getMySubmissionById = asyncHandler(async (req, res) => {
    const submission = await getUserSubmissionDetailService({ id: req.validatedParams.id, userId: req.user.id });
    if (!submission) throw ApiError.notFound("Submission not found.");
    res.status(200).json({ success: true, submission });
});
