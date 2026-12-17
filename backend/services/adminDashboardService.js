import prisma from "../lib/prisma.js";

export const getAdminDashboardService = async () => {
    const judged = { kind: "SUBMIT" };

    const [totalUsers, activeUsers, totalProblems, totalSubmissions, totalRuns, submissionGroups, difficultyGroups, languageGroups, recentSubmissions, totalDiscussions] =
        await Promise.all([
            prisma.user.count(),
            prisma.user.count({ where: { isActive: true } }),
            prisma.problem.count(),
            prisma.submission.count({ where: judged }),
            prisma.submission.count({ where: { kind: "RUN" } }),
            prisma.submission.groupBy({ by: ["status"], where: judged, _count: { _all: true } }),
            prisma.problem.groupBy({ by: ["difficulty"], _count: { _all: true } }),
            prisma.submission.groupBy({ by: ["language"], where: judged, _count: { _all: true } }),
            prisma.submission.findMany({
                where: judged,
                take: 10,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    language: true,
                    status: true,
                    runtimeMs: true,
                    createdAt: true,
                    user: { select: { id: true, name: true } },
                    problem: { select: { title: true, slug: true, difficulty: true } },
                },
            }),
            prisma.discussion.count(),
        ]);

    const submissionStatusCounts = {};
    submissionGroups.forEach((g) => { submissionStatusCounts[g.status] = g._count._all; });

    const problemDifficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
    difficultyGroups.forEach((g) => { problemDifficultyCounts[g.difficulty] = g._count._all; });

    const languageCounts = {};
    languageGroups.forEach((g) => { languageCounts[g.language] = g._count._all; });

    const acceptedSubmissions = submissionStatusCounts.ACCEPTED || 0;

    return {
        overview: {
            totalUsers,
            activeUsers,
            totalProblems,
            totalSubmissions,
            acceptedSubmissions,
            acceptanceRate: totalSubmissions ? Number(((acceptedSubmissions / totalSubmissions) * 100).toFixed(2)) : 0,
            totalRuns,
            totalDiscussions,
        },
        submissionStatusCounts,
        problemDifficultyCounts,
        languageCounts,
        recentSubmissions,
    };
};
