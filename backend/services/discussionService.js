import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import { buildPagination, toSkip } from "../utils/pagination.js";

const authorSelect = { select: { id: true, name: true, role: true } };
const problemSelect = { select: { id: true, title: true, slug: true, difficulty: true } };

const PREVIEW_LENGTH = 220;

export const listDiscussionsService = async ({ page, limit, search, problemId }) => {
    const where = {};
    if (problemId) where.problemId = problemId;
    if (search) {
        where.OR = [
            { title: { contains: search, mode: "insensitive" } },
            { content: { contains: search, mode: "insensitive" } },
        ];
    }

    const [rows, total] = await Promise.all([
        prisma.discussion.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: toSkip(page, limit),
            take: limit,
            select: {
                id: true,
                title: true,
                content: true,
                createdAt: true,
                updatedAt: true,
                author: authorSelect,
                problem: problemSelect,
                _count: { select: { replies: true } },
            },
        }),
        prisma.discussion.count({ where }),
    ]);

    const discussions = rows.map(({ content, _count, ...d }) => ({
        ...d,
        preview: content.length > PREVIEW_LENGTH ? `${content.slice(0, PREVIEW_LENGTH).trimEnd()}…` : content,
        replyCount: _count.replies,
    }));

    return { discussions, pagination: buildPagination({ page, limit, total }) };
};

export const getDiscussionService = async (id) => {
    const discussion = await prisma.discussion.findUnique({
        where: { id },
        select: {
            id: true,
            title: true,
            content: true,
            createdAt: true,
            updatedAt: true,
            author: authorSelect,
            problem: problemSelect,
            replies: {
                orderBy: { createdAt: "asc" },
                select: { id: true, content: true, createdAt: true, author: authorSelect },
            },
        },
    });

    if (!discussion) throw ApiError.notFound("Discussion not found.");
    return discussion;
};

export const createDiscussionService = async ({ authorId, title, content, problemId }) => {
    if (problemId) {
        const problem = await prisma.problem.findUnique({ where: { id: problemId }, select: { id: true } });
        if (!problem) throw ApiError.badRequest("The selected problem does not exist.");
    }

    return prisma.discussion.create({
        data: { authorId, title, content, problemId: problemId ?? null },
        select: { id: true, title: true, createdAt: true },
    });
};

export const createReplyService = async ({ discussionId, authorId, content }) => {
    const exists = await prisma.discussion.findUnique({ where: { id: discussionId }, select: { id: true } });
    if (!exists) throw ApiError.notFound("Discussion not found.");

    return prisma.discussionReply.create({
        data: { discussionId, authorId, content },
        select: { id: true, content: true, createdAt: true, author: authorSelect },
    });
};

const assertCanModify = (ownerId, user) => {
    if (ownerId !== user.id && user.role !== "ADMIN") {
        throw ApiError.forbidden("You can only delete your own posts.");
    }
};

export const deleteDiscussionService = async ({ id, user }) => {
    const discussion = await prisma.discussion.findUnique({ where: { id }, select: { authorId: true } });
    if (!discussion) throw ApiError.notFound("Discussion not found.");
    assertCanModify(discussion.authorId, user);
    await prisma.discussion.delete({ where: { id } });
};

export const deleteReplyService = async ({ replyId, user }) => {
    const reply = await prisma.discussionReply.findUnique({ where: { id: replyId }, select: { authorId: true } });
    if (!reply) throw ApiError.notFound("Reply not found.");
    assertCanModify(reply.authorId, user);
    await prisma.discussionReply.delete({ where: { id: replyId } });
};
