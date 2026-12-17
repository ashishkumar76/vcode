// "Submit Solution": judge source code against every configured test case.
// Each test case is a separate Judge0 execution with its own result row.

import prisma from "../lib/prisma.js";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import { outputsMatch } from "../utils/outputCompare.js";
import { createJudge0Submission, getJudge0Submission, isJudge0Pending, toExecutionFields } from "./judge0Service.js";

const STALE_AFTER_MS = 5 * 60 * 1000;
const FINAL_VERDICT_PRIORITY_FIRST = "COMPILATION_ERROR";

const submissionInclude = {
    problem: { select: { id: true, title: true, slug: true, difficulty: true, memoryLimitKb: true } },
    testResults: {
        include: {
            testCase: { select: { order: true, isHidden: true, input: true, expectedOutput: true } },
        },
    },
};

const findOwnSubmission = (id, userId) =>
    prisma.submission.findFirst({ where: { id, userId, kind: "SUBMIT" }, include: submissionInclude });

const sortResults = (results) => [...results].sort((a, b) => a.testCase.order - b.testCase.order);

// Overall verdict: compilation errors win (they apply to every test),
// otherwise the first failing test (by order) decides, LeetCode-style.
export const calculateFinalStatus = (orderedStatuses) => {
    if (orderedStatuses.length === 0) return "INTERNAL_ERROR";
    if (orderedStatuses.some((s) => s === "RUNNING" || s === "SUBMITTED")) return "RUNNING";
    if (orderedStatuses.includes(FINAL_VERDICT_PRIORITY_FIRST)) return FINAL_VERDICT_PRIORITY_FIRST;
    return orderedStatuses.find((s) => s !== "ACCEPTED") || "ACCEPTED";
};

// Remove Judge0 tokens and every piece of hidden test data.
export const toPublicSubmission = (submission, { includeSource = false } = {}) => {
    if (!submission) return null;

    const ordered = sortResults(submission.testResults || []);
    const passedTestCases = ordered.filter((r) => r.status === "ACCEPTED").length;

    const testCaseResults = ordered.map((result, index) => {
        const base = {
            index: index + 1,
            isHidden: result.testCase.isHidden,
            status: result.status,
            runtimeMs: result.runtimeMs,
            memoryKb: result.memoryKb,
        };

        if (result.testCase.isHidden) return base;

        return {
            ...base,
            input: result.testCase.input,
            expectedOutput: result.testCase.expectedOutput,
            stdout: result.stdout,
            stderr: result.stderr,
        };
    });

    const firstFailed = testCaseResults.find((r) => r.status !== "ACCEPTED" && r.status !== "RUNNING");

    const publicSubmission = {
        id: submission.id,
        problemId: submission.problemId,
        language: submission.language,
        status: submission.status,
        runtimeMs: submission.runtimeMs,
        memoryKb: submission.memoryKb,
        compileOutput: submission.compileOutput,
        stderr: submission.stderr,
        createdAt: submission.createdAt,
        problem: submission.problem
            ? { id: submission.problem.id, title: submission.problem.title, slug: submission.problem.slug, difficulty: submission.problem.difficulty }
            : undefined,
        totalTestCases: ordered.length,
        passedTestCases,
        firstFailedTest: firstFailed ? { index: firstFailed.index, isHidden: firstFailed.isHidden, status: firstFailed.status } : null,
        testCaseResults,
    };

    if (includeSource) publicSubmission.sourceCode = submission.sourceCode;

    return publicSubmission;
};

export const createJudgeSubmissionService = async ({ userId, problem, language, sourceCode }) => {
    const testCases = await prisma.problemTestCase.findMany({
        where: { problemId: problem.id },
        orderBy: { order: "asc" },
        select: { id: true, input: true },
    });

    if (testCases.length === 0) {
        throw ApiError.badRequest("This problem does not have any test cases configured yet.");
    }

    if (testCases.length > env.maxTestCasesPerProblem) {
        throw ApiError.badRequest(`This problem has too many test cases. Maximum allowed: ${env.maxTestCasesPerProblem}.`);
    }

    const submission = await prisma.submission.create({
        data: {
            userId,
            problemId: problem.id,
            kind: "SUBMIT",
            language,
            sourceCode,
            status: "RUNNING",
            testResults: {
                create: testCases.map((tc) => ({ status: "RUNNING", testCase: { connect: { id: tc.id } } })),
            },
        },
        select: { id: true },
    });

    await Promise.all(
        testCases.map(async (testCase) => {
            const where = { submissionId_testCaseId: { submissionId: submission.id, testCaseId: testCase.id } };

            try {
                const { token } = await createJudge0Submission({
                    language,
                    sourceCode,
                    stdin: testCase.input,
                    timeLimitMs: problem.timeLimitMs,
                    memoryLimitKb: problem.memoryLimitKb,
                });

                await prisma.submissionTestResult.update({ where, data: { judgeToken: token } });
            } catch (error) {
                console.error("[judge0] test-case submission failed:", error.message);
                await prisma.submissionTestResult.update({
                    where,
                    data: { status: "INTERNAL_ERROR", stderr: "The code execution service is unavailable." },
                });
            }
        })
    );

    return getUserJudgeSubmissionService({ id: submission.id, userId });
};

const pollPendingResults = async (submission) => {
    const now = Date.now();
    const memoryLimitKb = submission.problem.memoryLimitKb;

    await Promise.all(
        submission.testResults
            .filter((r) => r.status === "RUNNING")
            .map(async (testResult) => {
                if (testResult.judgeToken) {
                    try {
                        const result = await getJudge0Submission(testResult.judgeToken);

                        if (!isJudge0Pending(result.status?.id)) {
                            const fields = toExecutionFields(result, { memoryLimitKb });

                            // Judge0 "Accepted" only means the program exited normally.
                            // VCode decides correctness by comparing output.
                            if (fields.status === "ACCEPTED" || fields.status === "WRONG_ANSWER") {
                                fields.status = outputsMatch(fields.stdout, testResult.testCase.expectedOutput)
                                    ? "ACCEPTED"
                                    : "WRONG_ANSWER";
                            }

                            await prisma.submissionTestResult.update({ where: { id: testResult.id }, data: fields });
                            return;
                        }
                    } catch (error) {
                        // Keep the result RUNNING on temporary network errors.
                        console.error("[judge0] polling failed:", error.message);
                    }
                }

                if (now - testResult.createdAt.getTime() > STALE_AFTER_MS) {
                    await prisma.submissionTestResult.updateMany({
                        where: { id: testResult.id, status: "RUNNING" },
                        data: { status: "INTERNAL_ERROR", stderr: "Judging timed out." },
                    });
                }
            })
    );
};

// Poll Judge0 for unfinished test cases and return the latest public view.
export const getUserJudgeSubmissionService = async ({ id, userId }) => {
    const existing = await findOwnSubmission(id, userId);
    if (!existing) return null;

    // Final verdicts never change; skip Judge0 entirely.
    if (existing.status !== "RUNNING" && existing.status !== "SUBMITTED") {
        return toPublicSubmission(existing);
    }

    await pollPendingResults(existing);

    const updated = await findOwnSubmission(id, userId);
    const ordered = sortResults(updated.testResults);
    const finalStatus = calculateFinalStatus(ordered.map((r) => r.status));

    if (finalStatus !== "RUNNING") {
        const runtimes = ordered.map((r) => r.runtimeMs).filter((v) => v != null);
        const memories = ordered.map((r) => r.memoryKb).filter((v) => v != null);

        const compileOutput = ordered.find((r) => r.compileOutput)?.compileOutput ?? null;
        // Only visible test cases may contribute diagnostics; hidden stderr could echo hidden input.
        const stderr = ordered.find((r) => !r.testCase.isHidden && r.status !== "ACCEPTED" && r.stderr)?.stderr ?? null;

        await prisma.submission.updateMany({
            where: { id, status: { in: ["RUNNING", "SUBMITTED"] } },
            data: {
                status: finalStatus,
                runtimeMs: runtimes.length ? Math.max(...runtimes) : null,
                memoryKb: memories.length ? Math.max(...memories) : null,
                compileOutput,
                stderr,
            },
        });

        return toPublicSubmission(await findOwnSubmission(id, userId));
    }

    return toPublicSubmission({ ...updated, status: "RUNNING" });
};

// Full detail of one of the user's own judged submissions, including source code.
export const getUserSubmissionDetailService = async ({ id, userId }) => {
    const submission = await findOwnSubmission(id, userId);
    return toPublicSubmission(submission, { includeSource: true });
};
