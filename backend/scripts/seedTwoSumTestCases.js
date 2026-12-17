// Kept from the original project for compatibility. Adds the Two Sum test cases
// only if the problem has none, and corrects the hidden case whose expected
// output was wrong ("1 3" -> "3 4"). Prefer `npx prisma db seed`, which does this too.
import prisma from "../lib/prisma.js";
import problems from "../prisma/seed-data/problems.js";

const seed = problems.find((p) => p.slug === "two-sum");

try {
    const problem = await prisma.problem.findUnique({ where: { slug: "two-sum" }, include: { _count: { select: { testCases: true } } } });
    if (!problem) throw new Error('Problem with slug "two-sum" was not found. Run `npx prisma db seed` first.');

    if (problem._count.testCases === 0) {
        const { count } = await prisma.problemTestCase.createMany({
            data: seed.testCases.map((tc) => ({ ...tc, problemId: problem.id })),
            skipDuplicates: true,
        });
        console.log(`Inserted ${count} Two Sum test cases.`);
    } else {
        console.log(`Two Sum already has ${problem._count.testCases} test cases; none inserted.`);
    }

    const { count } = await prisma.problemTestCase.updateMany({
        where: { problemId: problem.id, input: "5\n1 8 12 3 7\n10\n", expectedOutput: "1 3" },
        data: { expectedOutput: "3 4" },
    });
    if (count) console.log(`Corrected ${count} hidden test case(s).`);
} catch (error) {
    console.error("Two Sum test-case seeding failed:", error.message);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}
