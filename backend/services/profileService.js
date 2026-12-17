import prisma from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/client.js";

const ACTIVITY_DAYS = 365;

const toDayKey = (date) => date.toISOString().slice(0, 10);

// Streaks are computed on UTC calendar days from judged submissions.
export const computeStreaks = (dayKeys, today = new Date()) => {
    const days = new Set(dayKeys);
    if (days.size === 0) return { current: 0, longest: 0 };

    const sorted = [...days].sort();
    let longest = 1;
    let run = 1;
    for (let i = 1; i < sorted.length; i++) {
        const prev = new Date(`${sorted[i - 1]}T00:00:00Z`);
        const cur = new Date(`${sorted[i]}T00:00:00Z`);
        run = cur - prev === 86400000 ? run + 1 : 1;
        longest = Math.max(longest, run);
    }

    // Current streak counts back from today, or from yesterday if today has no activity yet.
    const cursor = new Date(`${toDayKey(today)}T00:00:00Z`);
    if (!days.has(toDayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
    let current = 0;
    while (days.has(toDayKey(cursor))) {
        current++;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
    }

    return { current, longest };
};

export const getMyProfileService = async (userId) => {
    const judged = { userId, kind: "SUBMIT" };

    const [user, totalSubmissions, acceptedSubmissions, solvedGroups, attemptedGroups, recentSubmissions, languageGroups, activityRows] =
        await Promise.all([
            prisma.user.findUnique({
                where: { id: userId },
                select: { id: true, name: true, email: true, role: true, createdAt: true },
            }),
            prisma.submission.count({ where: judged }),
            prisma.submission.count({ where: { ...judged, status: "ACCEPTED" } }),
            // Unique solved problem IDs (not the number of accepted submissions).
            prisma.submission.groupBy({ by: ["problemId"], where: { ...judged, status: "ACCEPTED" } }),
            prisma.submission.groupBy({ by: ["problemId"], where: judged }),
            prisma.submission.findMany({
                where: judged,
                orderBy: { createdAt: "desc" },
                take: 10,
                select: {
                    id: true,
                    problemId: true,
                    language: true,
                    status: true,
                    runtimeMs: true,
                    memoryKb: true,
                    createdAt: true,
                    problem: { select: { id: true, title: true, slug: true, difficulty: true } },
                },
            }),
            prisma.submission.groupBy({ by: ["language"], where: judged, _count: { _all: true } }),
            prisma.$queryRaw(Prisma.sql`
                SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
                FROM "Submission"
                WHERE "userId" = ${userId}
                  AND "kind" = 'SUBMIT'::"SubmissionKind"
                  AND "createdAt" >= NOW() - (${ACTIVITY_DAYS} * INTERVAL '1 day')
                GROUP BY 1
                ORDER BY 1
            `),
        ]);

    if (!user) return null;

    const solvedIds = solvedGroups.map((g) => g.problemId);

    const [solvedProblems, problemTotals] = await Promise.all([
        solvedIds.length
            ? prisma.problem.findMany({
                where: { id: { in: solvedIds } },
                select: { id: true, title: true, slug: true, difficulty: true, topic: true },
                orderBy: { title: "asc" },
            })
            : [],
        prisma.problem.groupBy({ by: ["difficulty"], _count: { _all: true } }),
    ]);

    const solvedByDifficulty = { easy: 0, medium: 0, hard: 0, other: 0 };
    solvedProblems.forEach((p) => {
        const key = p.difficulty?.toLowerCase();
        if (key in solvedByDifficulty) solvedByDifficulty[key]++;
        else solvedByDifficulty.other++;
    });

    const totalByDifficulty = { easy: 0, medium: 0, hard: 0 };
    problemTotals.forEach((g) => {
        const key = g.difficulty?.toLowerCase();
        if (key in totalByDifficulty) totalByDifficulty[key] = g._count._all;
    });

    const activity = activityRows.map((r) => ({ date: r.day, count: Number(r.count) }));

    return {
        user,
        stats: {
            totalSubmissions,
            acceptedSubmissions,
            solvedProblems: solvedProblems.length,
            attemptedProblems: attemptedGroups.length,
            acceptanceRate: totalSubmissions ? Number(((acceptedSubmissions / totalSubmissions) * 100).toFixed(1)) : 0,
            solvedByDifficulty,
            totalByDifficulty,
            languages: languageGroups
                .map((g) => ({ language: g.language, count: g._count._all }))
                .sort((a, b) => b.count - a.count),
            streak: computeStreaks(activity.map((a) => a.date)),
            activeDays: activity.length,
        },
        activity,
        solvedProblems,
        recentSubmissions,
    };
};
