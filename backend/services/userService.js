import prisma from "../lib/prisma.js";

export const publicUserSelect = {
    id: true,
    name: true,
    email: true,
    role: true,
    isActive: true,
    createdAt: true,
    updatedAt: true,
};

export const findUserByEmailService = (email) => prisma.user.findUnique({ where: { email } });

export const findUserByIdService = (id) => prisma.user.findUnique({ where: { id } });

export const getPublicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});

// Public signup always creates a USER; the role is never taken from the request.
export const createUserService = ({ name, email, passwordHash }) =>
    prisma.user.create({
        data: { name, email, passwordHash, role: "USER" },
        select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
    });
