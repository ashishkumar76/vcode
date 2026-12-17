import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import createSlug from "../utils/createSlug.js";
import { buildPagination, toSkip } from "../utils/pagination.js";

const DIFFICULTY_RANK = { Easy: 1, Medium: 2, Hard: 3 };

const summarySelect = {
    id: true,
    slug: true,
    title: true,
    difficulty: true,
    topic: true,
    tags: true,
    createdAt: true,
};

const toNullableText = (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const text = Array.isArray(value) ? value.join("\n") : value;
    return text.trim() ? text : null;
};

// Distinct problem IDs the user has solved / attempted (judged submissions only).
export const getUserProblemProgress = async (userId) => {
    if (!userId) return { solved: new Set(), attempted: new Set() };

    const groups = await prisma.submission.groupBy({
        by: ["problemId", "status"],
        where: { userId, kind: "SUBMIT" },
    });

    const solved = new Set();
    const attempted = new Set();
    groups.forEach((g) => {
        attempted.add(g.problemId);
        if (g.status === "ACCEPTED") solved.add(g.problemId);
    });

    return { solved, attempted };
};

const getAcceptanceByProblem = async (problemIds) => {
    if (!problemIds.length) return new Map();

    const groups = await prisma.submission.groupBy({
        by: ["problemId", "status"],
        where: { problemId: { in: problemIds }, kind: "SUBMIT" },
        _count: { _all: true },
    });

    const map = new Map();
    groups.forEach((g) => {
        const entry = map.get(g.problemId) || { total: 0, accepted: 0 };
        entry.total += g._count._all;
        if (g.status === "ACCEPTED") entry.accepted += g._count._all;
        map.set(g.problemId, entry);
    });
    return map;
};

const buildProblemWhere = ({ search, difficulty, topic, tag }) => {
    const where = {};
    if (difficulty) where.difficulty = difficulty;
    if (topic) where.topic = topic;
    if (tag) where.tags = { has: tag };
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { topic: { contains: search, mode: "insensitive" } },
            { tags: { has: search } },
        ];
    }
    return where;
};

export const listProblemsService = async ({ page, limit, search, difficulty, topic, tag, status, sort, order, userId }) => {
    const where = buildProblemWhere({ search, difficulty, topic, tag });
    const progress = await getUserProblemProgress(userId);

    if (status && userId) {
        if (status === "solved") where.id = { in: [...progress.solved] };
        if (status === "attempted") where.id = { in: [...progress.attempted].filter((id) => !progress.solved.has(id)) };
        if (status === "todo") where.id = { notIn: [...progress.attempted] };
    }

    let problems;
    let total;

    if (sort === "difficulty") {
        // Difficulty is stored as text, so rank it in memory using a lightweight query.
        const light = await prisma.problem.findMany({ where, select: { id: true, difficulty: true } });
        light.sort((a, b) => {
            const diff = (DIFFICULTY_RANK[a.difficulty] || 9) - (DIFFICULTY_RANK[b.difficulty] || 9);
            return (order === "desc" ? -diff : diff) || a.id - b.id;
        });
        total = light.length;
        const pageIds = light.slice(toSkip(page, limit), toSkip(page, limit) + limit).map((p) => p.id);
        const rows = await prisma.problem.findMany({ where: { id: { in: pageIds } }, select: summarySelect });
        const byId = new Map(rows.map((r) => [r.id, r]));
        problems = pageIds.map((id) => byId.get(id)).filter(Boolean);
    } else {
        const orderBy =
            sort === "title" ? { title: order }
                : sort === "newest" ? { createdAt: order === "asc" ? "desc" : "asc" }
                    : sort === "popular" ? [{ submissions: { _count: "desc" } }, { id: "asc" }]
                        : { id: order };

        [problems, total] = await Promise.all([
            prisma.problem.findMany({ where, orderBy, skip: toSkip(page, limit), take: limit, select: summarySelect }),
            prisma.problem.count({ where }),
        ]);
    }

    const acceptance = await getAcceptanceByProblem(problems.map((p) => p.id));

    const enriched = problems.map((p) => {
        const a = acceptance.get(p.id) || { total: 0, accepted: 0 };
        return {
            ...p,
            totalSubmissions: a.total,
            acceptanceRate: a.total ? Number(((a.accepted / a.total) * 100).toFixed(1)) : null,
            userStatus: userId ? (progress.solved.has(p.id) ? "solved" : progress.attempted.has(p.id) ? "attempted" : "todo") : null,
        };
    });

    return { problems: enriched, pagination: buildPagination({ page, limit, total }) };
};

// Filter options for the problem list.
export const getProblemMetaService = async () => {
    const [topicGroups, difficultyGroups, tagRows, total] = await Promise.all([
        prisma.problem.groupBy({ by: ["topic"], _count: { _all: true }, orderBy: { topic: "asc" } }),
        prisma.problem.groupBy({ by: ["difficulty"], _count: { _all: true } }),
        prisma.problem.findMany({ select: { tags: true } }),
        prisma.problem.count(),
    ]);

    const tagCounts = new Map();
    tagRows.forEach((row) => row.tags.forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1)));

    const difficulties = { Easy: 0, Medium: 0, Hard: 0 };
    difficultyGroups.forEach((g) => { difficulties[g.difficulty] = g._count._all; });

    return {
        total,
        difficulties,
        topics: topicGroups.map((g) => ({ name: g.topic, count: g._count._all })),
        tags: [...tagCounts.entries()]
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .map(([name, count]) => ({ name, count })),
    };
};

export const findProblemByIdService = (id) => prisma.problem.findUnique({ where: { id } });

export const findProblemBySlugService = (slug) => prisma.problem.findUnique({ where: { slug } });

// Public problem detail. Only non-hidden test cases are included, as samples.
export const getPublicProblemService = async (slug, userId) => {
    const problem = await prisma.problem.findUnique({
        where: { slug },
        include: {
            testCases: {
                where: { isHidden: false },
                orderBy: { order: "asc" },
                select: { id: true, order: true, input: true, expectedOutput: true },
            },
            _count: { select: { testCases: true } },
        },
    });

    if (!problem) return null;

    const [totalSubmissions, acceptedSubmissions, progress] = await Promise.all([
        prisma.submission.count({ where: { problemId: problem.id, kind: "SUBMIT" } }),
        prisma.submission.count({ where: { problemId: problem.id, kind: "SUBMIT", status: "ACCEPTED" } }),
        getUserProblemProgress(userId),
    ]);

    const { testCases, _count, ...rest } = problem;

    return {
        ...rest,
        sampleTestCases: testCases,
        totalTestCases: _count.testCases,
        stats: {
            totalSubmissions,
            acceptedSubmissions,
            acceptanceRate: totalSubmissions ? Number(((acceptedSubmissions / totalSubmissions) * 100).toFixed(1)) : null,
        },
        userStatus: userId ? (progress.solved.has(problem.id) ? "solved" : progress.attempted.has(problem.id) ? "attempted" : "todo") : null,
    };
};

const buildProblemData = (input) => {
    const data = {
        title: input.title,
        difficulty: input.difficulty,
        topic: input.topic,
        description: input.description ?? null,
        examples: input.examples ?? null,
        constraints: toNullableText(input.constraints) ?? null,
        hints: toNullableText(input.hints) ?? null,
        tags: input.tags ?? [],
    };
    if (input.timeLimitMs !== undefined) data.timeLimitMs = input.timeLimitMs;
    if (input.memoryLimitKb !== undefined) data.memoryLimitKb = input.memoryLimitKb;
    return data;
};

export const createProblemService = async (input) => {
    const slug = createSlug(input.title);
    if (!slug) throw ApiError.badRequest("Unable to generate a valid URL slug from this title.");

    if (await findProblemBySlugService(slug)) {
        throw ApiError.conflict("A problem with this title already exists.");
    }

    return prisma.problem.create({ data: { slug, ...buildProblemData(input) } });
};

// The slug is kept stable on update so existing links keep working.
export const updateProblemService = async (id, input) => {
    if (!(await findProblemByIdService(id))) throw ApiError.notFound("Problem not found.");
    return prisma.problem.update({ where: { id }, data: buildProblemData(input) });
};

export const deleteProblemService = async (id) => {
    if (!(await findProblemByIdService(id))) throw ApiError.notFound("Problem not found.");

    const submissionCount = await prisma.submission.count({ where: { problemId: id, kind: "SUBMIT" } });
    if (submissionCount > 0) {
        throw ApiError.conflict(
            `This problem has ${submissionCount} judged submission${submissionCount === 1 ? "" : "s"} and cannot be deleted without losing user history.`
        );
    }

    // Custom "Run Code" executions are not user history; remove them with the problem.
    await prisma.$transaction([
        prisma.submission.deleteMany({ where: { problemId: id, kind: "RUN" } }),
        prisma.problem.delete({ where: { id } }),
    ]);
};

// Admin list with test-case and submission counts.
export const listAdminProblemsService = async ({ page, limit, search }) => {
    const where = buildProblemWhere({ search });

    const [rows, total] = await Promise.all([
        prisma.problem.findMany({
            where,
            orderBy: { id: "asc" },
            skip: toSkip(page, limit),
            take: limit,
            select: {
                ...summarySelect,
                timeLimitMs: true,
                memoryLimitKb: true,
                updatedAt: true,
                _count: { select: { testCases: true, submissions: true } },
            },
        }),
        prisma.problem.count({ where }),
    ]);

    const ids = rows.map((r) => r.id);
    const hiddenGroups = ids.length
        ? await prisma.problemTestCase.groupBy({ by: ["problemId"], where: { problemId: { in: ids }, isHidden: true }, _count: { _all: true } })
        : [];
    const hiddenById = new Map(hiddenGroups.map((g) => [g.problemId, g._count._all]));

    const problems = rows.map(({ _count, ...row }) => ({
        ...row,
        testCaseCount: _count.testCases,
        hiddenTestCaseCount: hiddenById.get(row.id) || 0,
        submissionCount: _count.submissions,
    }));

    return { problems, pagination: buildPagination({ page, limit, total }) };
};
