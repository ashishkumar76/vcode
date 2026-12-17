import { z } from "zod";
import { paginationQuery, optionalTrimmed } from "./common.js";

export const adminUserListQuery = z.object({
    ...paginationQuery,
    search: optionalTrimmed(100),
    role: z.enum(["USER", "ADMIN"]).optional(),
    status: z.enum(["active", "inactive"]).optional(),
});

export const userStatusSchema = z.object({
    isActive: z.boolean({ message: "isActive must be true or false." }),
});

export const adminProblemListQuery = z.object({
    ...paginationQuery,
    search: optionalTrimmed(100),
});
