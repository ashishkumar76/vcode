import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import { buildPagination, toSkip } from "../utils/pagination.js";

const adminUserSelect = { id: true, name: true, email: true, role: true, isActive: true, createdAt: true };

export const getAdminUsersService = async ({ search, role, status, page, limit }) => {
    const where = {};
    if (search) {
        where.OR = [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
        ];
    }
    if (role) where.role = role;
    if (status) where.isActive = status === "active";

    const [rows, total] = await Promise.all([
        prisma.user.findMany({
            where,
            skip: toSkip(page, limit),
            take: limit,
            orderBy: { createdAt: "desc" },
            select: { ...adminUserSelect, _count: { select: { submissions: { where: { kind: "SUBMIT" } } } } },
        }),
        prisma.user.count({ where }),
    ]);

    const users = rows.map(({ _count, ...u }) => ({ ...u, submissionCount: _count.submissions }));

    return { users, pagination: buildPagination({ page, limit, total }) };
};

export const updateUserStatusService = async ({ actingUserId, userId, isActive }) => {
    if (userId === actingUserId && !isActive) {
        throw ApiError.badRequest("You cannot deactivate your own account.");
    }

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true } });
    if (!user) throw ApiError.notFound("User not found.");

    // Admin accounts are protected from being disabled through the dashboard.
    if (user.role === "ADMIN" && !isActive) {
        throw ApiError.forbidden("Administrator accounts cannot be deactivated from the dashboard.");
    }

    return prisma.user.update({ where: { id: userId }, data: { isActive }, select: adminUserSelect });
};
