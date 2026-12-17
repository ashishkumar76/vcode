// Usage: npm run make-admin -- someone@example.com
// Promotes an existing account to ADMIN (public signup can never do this).
import prisma from "../lib/prisma.js";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
    console.error("Usage: npm run make-admin -- <email>");
    process.exit(1);
}

try {
    const user = await prisma.user.update({ where: { email }, data: { role: "ADMIN", isActive: true }, select: { id: true, email: true, role: true } });
    console.log(`Promoted ${user.email} (id ${user.id}) to ${user.role}.`);
} catch (error) {
    console.error(error.code === "P2025" ? `No account found for ${email}. Sign up first.` : error);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}
