import prisma from "../lib/prisma.js";
import { SUPPORTED_LANGUAGES } from "../utils/statuses.js";

// Public, real platform numbers for the landing page.
export const getPlatformStatsService = async () => {
    const [totalProblems, totalUsers, totalSubmissions, acceptedSubmissions, difficultyGroups, totalDiscussions] =
        await Promise.all([
            prisma.problem.count(),
            prisma.user.count({ where: { isActive: true } }),
            prisma.submission.count({ where: { kind: "SUBMIT" } }),
            prisma.submission.count({ where: { kind: "SUBMIT", status: "ACCEPTED" } }),
            prisma.problem.groupBy({ by: ["difficulty"], _count: { _all: true } }),
            prisma.discussion.count(),
        ]);

    const problemsByDifficulty = { Easy: 0, Medium: 0, Hard: 0 };
    difficultyGroups.forEach((g) => { problemsByDifficulty[g.difficulty] = g._count._all; });

    return {
        totalProblems,
        totalUsers,
        totalSubmissions,
        acceptedSubmissions,
        totalDiscussions,
        supportedLanguages: SUPPORTED_LANGUAGES.length,
        problemsByDifficulty,
    };
};
