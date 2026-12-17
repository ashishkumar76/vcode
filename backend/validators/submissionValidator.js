import { z } from "zod";
import { paginationQuery } from "./common.js";
import { SUPPORTED_LANGUAGES } from "../utils/statuses.js";

const sourceCode = z.string()
    .max(50000, "Source code cannot exceed 50,000 characters")
    .refine((code) => code.trim().length > 0, "Source code is required");

export const submissionSchema = z.object({
    problemId: z.number().int().positive("Problem ID must be a positive integer"),
    language: z.enum(SUPPORTED_LANGUAGES, { message: "Unsupported language" }),
    sourceCode,
});

export const runSubmissionSchema = submissionSchema.extend({
    stdin: z.string().max(10000, "Input cannot exceed 10,000 characters").optional().default(""),
});

// Run several inputs in one request (the "Testcase" console). Each input is a separate
// Judge0 execution, but the request counts once against the execution rate limit.
export const MAX_RUN_BATCH = 6;
export const runBatchSchema = submissionSchema.extend({
    inputs: z.array(z.string().max(10000, "Each input cannot exceed 10,000 characters"))
        .min(1, "Provide at least one input")
        .max(MAX_RUN_BATCH, `At most ${MAX_RUN_BATCH} test cases can be run at once`),
});

export const submissionListQuery = z.object({
    ...paginationQuery,
    problemId: z.coerce.number().int().positive().optional(),
    status: z.enum([
        "ACCEPTED", "WRONG_ANSWER", "TIME_LIMIT_EXCEEDED", "MEMORY_LIMIT_EXCEEDED",
        "COMPILATION_ERROR", "RUNTIME_ERROR", "INTERNAL_ERROR", "RUNNING",
    ]).optional(),
});
