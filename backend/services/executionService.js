// "Run Code": execute source with custom stdin through Judge0.
// Stored with kind = RUN so it never affects history or statistics.

import prisma from "../lib/prisma.js";
import { createJudge0Submission, getJudge0Submission, isJudge0Pending, toExecutionFields } from "./judge0Service.js";

const STALE_AFTER_MS = 3 * 60 * 1000;

// Fields safe to return. judgeToken and sourceCode are never exposed here.
const executionSelect = {
    id: true,
    problemId: true,
    kind: true,
    language: true,
    status: true,
    runtimeMs: true,
    memoryKb: true,
    stdout: true,
    stderr: true,
    compileOutput: true,
    createdAt: true,
};

export const executeCodeService = async ({ userId, problem, language, sourceCode, stdin }) => {
    const run = await prisma.submission.create({
        data: { userId, problemId: problem.id, kind: "RUN", language, sourceCode, status: "RUNNING" },
        select: { id: true },
    });

    try {
        const { token } = await createJudge0Submission({
            language,
            sourceCode,
            stdin,
            timeLimitMs: problem.timeLimitMs,
            memoryLimitKb: problem.memoryLimitKb,
        });

        return await prisma.submission.update({
            where: { id: run.id },
            data: { judgeToken: token },
            select: executionSelect,
        });
    } catch (error) {
        console.error("[judge0] run submission failed:", error.message);

        return prisma.submission.update({
            where: { id: run.id },
            data: { status: "INTERNAL_ERROR", stderr: "The code execution service is unavailable. Please try again in a moment." },
            select: executionSelect,
        });
    }
};

// Run the same code against several inputs in parallel (one RUN record each).
export const executeBatchService = async ({ userId, problem, language, sourceCode, inputs }) =>
    Promise.all(inputs.map((stdin) => executeCodeService({ userId, problem, language, sourceCode, stdin })));

export const getUserExecutionStatusService = async ({ id, userId }) => {
    const run = await prisma.submission.findFirst({
        where: { id, userId, kind: "RUN" },
        select: {
            id: true,
            status: true,
            judgeToken: true,
            createdAt: true,
            problem: { select: { memoryLimitKb: true } },
        },
    });

    if (!run) return null;

    if (run.status === "RUNNING") {
        if (run.judgeToken) {
            try {
                const result = await getJudge0Submission(run.judgeToken);

                if (!isJudge0Pending(result.status?.id)) {
                    await prisma.submission.update({
                        where: { id: run.id },
                        data: toExecutionFields(result, { memoryLimitKb: run.problem.memoryLimitKb }),
                    });
                }
            } catch (error) {
                // A temporary provider error should not fail a queued run.
                console.error("[judge0] run polling failed:", error.message);
            }
        }

        if (Date.now() - run.createdAt.getTime() > STALE_AFTER_MS) {
            await prisma.submission.updateMany({
                where: { id: run.id, status: "RUNNING" },
                data: { status: "INTERNAL_ERROR", stderr: "Execution timed out waiting for the judge." },
            });
        }
    }

    return prisma.submission.findFirst({ where: { id, userId, kind: "RUN" }, select: executionSelect });
};
