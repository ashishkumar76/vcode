import { z } from "zod";

export const idParam = (name = "id") =>
    z.object({ [name]: z.coerce.number().int().positive(`Invalid ${name}`) });

export const paginationQuery = {
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
};

export const optionalTrimmed = (max = 100) =>
    z.string().trim().max(max).optional().transform((v) => (v ? v : undefined));
