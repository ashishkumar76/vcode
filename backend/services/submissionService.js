import prisma from "../lib/prisma.js";
import { buildPagination, toSkip } from "../utils/pagination.js";

// Paginated history of the user's judged submissions (Run Code executions excluded).
export const getUserSubmissionsService = async ({ userId, page, limit, problemId, status }) => {
    const where = { userId, kind: "SUBMIT" };
    if (problemId) where.problemId = problemId;
    if (status) where.status = status;

    const [rows, total] = await Promise.all([
        prisma.submission.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: toSkip(page, limit),
            take: limit,
            select: {
                id: true,
                problemId: true,
                language: true,
                status: true,
                runtimeMs: true,
                memoryKb: true,
                createdAt: true,
                problem: { select: { title: true, slug: true, difficulty: true } },
                _count: { select: { testResults: true } },
            },
        }),
        prisma.submission.count({ where }),
    ]);

    // Passed counts for this page in one grouped query.
    const ids = rows.map((r) => r.id);
    const passedGroups = ids.length
        ? await prisma.submissionTestResult.groupBy({
            by: ["submissionId"],
            where: { submissionId: { in: ids }, status: "ACCEPTED" },
            _count: { _all: true },
        })
        : [];
    const passedById = new Map(passedGroups.map((g) => [g.submissionId, g._count._all]));

    const submissions = rows.map(({ _count, ...row }) => ({
        ...row,
        totalTestCases: _count.testResults,
        passedTestCases: passedById.get(row.id) || 0,
    }));

    return { submissions, pagination: buildPagination({ page, limit, total }) };
};
