import { z } from "zod";
import { paginationQuery, optionalTrimmed } from "./common.js";
import { DIFFICULTIES } from "../utils/statuses.js";

const exampleSchema = z.object({
    input: z.string().trim().min(1, "Example input is required").max(5000),
    output: z.string().trim().min(1, "Example output is required").max(5000),
    explanation: z.string().trim().max(5000).optional().nullable(),
});

const textOrArray = z.union([
    z.string().trim().max(20000),
    z.array(z.string().trim().min(1).max(2000)).max(50),
]);

export const problemSchema = z.object({
    title: z.string().trim().min(3, "Title must contain at least 3 characters").max(120, "Title is too long"),
    difficulty: z.enum(DIFFICULTIES, { message: "Difficulty must be Easy, Medium or Hard" }),
    topic: z.string().trim().min(2, "Topic is required").max(80),
    description: z.string().trim().min(10, "Description must contain at least 10 characters").max(50000).nullable().optional(),
    examples: z.array(exampleSchema).max(20).nullable().optional(),
    constraints: textOrArray.nullable().optional(),
    hints: textOrArray.nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(20).optional()
        .transform((tags) => (tags ? [...new Set(tags)] : tags)),
    timeLimitMs: z.number().int().min(500, "Time limit must be at least 500 ms").max(10000, "Time limit cannot exceed 10,000 ms").optional(),
    memoryLimitKb: z.number().int().min(32000, "Memory limit must be at least 32,000 KB").max(512000, "Memory limit cannot exceed 512,000 KB").optional(),
});

export const SORT_OPTIONS = ["id", "title", "difficulty", "newest", "popular"];

export const problemListQuery = z.object({
    ...paginationQuery,
    search: optionalTrimmed(100),
    difficulty: z.enum(DIFFICULTIES).optional(),
    topic: optionalTrimmed(80),
    tag: optionalTrimmed(40),
    status: z.enum(["solved", "attempted", "todo"]).optional(),
    sort: z.enum(SORT_OPTIONS).default("id"),
    order: z.enum(["asc", "desc"]).default("asc"),
});
