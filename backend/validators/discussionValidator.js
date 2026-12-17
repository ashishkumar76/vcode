import { z } from "zod";
import { paginationQuery, optionalTrimmed } from "./common.js";

export const discussionListQuery = z.object({
    ...paginationQuery,
    limit: z.coerce.number().int().min(1).max(50).default(15),
    search: optionalTrimmed(100),
    problemId: z.coerce.number().int().positive().optional(),
});

export const createDiscussionSchema = z.object({
    title: z.string().trim().min(5, "Title must contain at least 5 characters").max(150, "Title is too long"),
    content: z.string().trim().min(10, "Write at least 10 characters").max(10000, "Post cannot exceed 10,000 characters"),
    problemId: z.number().int().positive().nullable().optional(),
});

export const createReplySchema = z.object({
    content: z.string().trim().min(2, "Reply is too short").max(5000, "Reply cannot exceed 5,000 characters"),
});
