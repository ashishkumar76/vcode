import { z } from "zod";

const input = z.string().max(50000, "Test-case input cannot exceed 50,000 characters");
const expectedOutput = z.string().max(50000, "Expected output cannot exceed 50,000 characters");
const order = z.number().int().nonnegative("Order must be zero or greater").max(100000);

export const createTestCaseSchema = z.object({
    input,
    expectedOutput,
    isHidden: z.boolean().default(false),
    order: order.optional(),
});

export const updateTestCaseSchema = z.object({
    input: input.optional(),
    expectedOutput: expectedOutput.optional(),
    isHidden: z.boolean().optional(),
    order: order.optional(),
}).refine((data) => Object.keys(data).length > 0, "Provide at least one field to update.");
