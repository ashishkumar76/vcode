// Idempotent, non-destructive seed.
// * Creates a seed problem only when no problem with the same slug or title exists.
// * Never overwrites problems you have edited.
// * For the four original problems: if a description is still exactly the original
//   seed text, it is updated to document the stdin/stdout format, and test cases are
//   added only when the problem has none.
// * Fixes the incorrect hidden Two Sum test case from the original project
//   ("1 8 12 3 7 / 10" expected "1 3"; the correct answer is "3 4").

import prisma from "../lib/prisma.js";
import problems from "./seed-data/problems.js";

const toText = (value) => (Array.isArray(value) ? value.join("\n") : value ?? null);

const TWO_SUM_BAD_CASE = { input: "5\n1 8 12 3 7\n10\n", wrong: "1 3", correct: "3 4" };

const fixTwoSumHiddenCase = async (problemId) => {
    const result = await prisma.problemTestCase.updateMany({
        where: { problemId, input: TWO_SUM_BAD_CASE.input, expectedOutput: TWO_SUM_BAD_CASE.wrong },
        data: { expectedOutput: TWO_SUM_BAD_CASE.correct },
    });
    if (result.count) console.log(`  fixed ${result.count} incorrect Two Sum test case(s): "${TWO_SUM_BAD_CASE.wrong}" -> "${TWO_SUM_BAD_CASE.correct}"`);
};

const main = async () => {
    let created = 0;
    let skipped = 0;

    for (const seed of problems) {
        const { testCases, legacy, legacyDescription, ...fields } = seed;
        const data = { ...fields, constraints: toText(fields.constraints), hints: toText(fields.hints) };

        let existing = await prisma.problem.findUnique({
            where: { slug: seed.slug },
            include: { _count: { select: { testCases: true } } },
        });

        if (!existing) {
            const sameTitle = await prisma.problem.findFirst({ where: { title: { equals: seed.title, mode: "insensitive" } } });
            if (sameTitle) {
                console.log(`skip   ${seed.title}: a problem with this title already exists (id ${sameTitle.id})`);
                skipped++;
                continue;
            }

            await prisma.problem.create({ data: { ...data, testCases: { create: testCases } } });
            console.log(`create ${seed.title} (${testCases.length} test cases)`);
            created++;
            continue;
        }

        console.log(`keep   ${seed.title} (id ${existing.id})`);

        if (legacy) {
            const original = legacyDescription ?? seed.description.split("\n\nInput format")[0];
            if (existing.description === original) {
                await prisma.problem.update({
                    where: { id: existing.id },
                    data: { description: data.description, examples: data.examples },
                });
                console.log("  documented stdin/stdout format (description was unchanged from the original seed)");
            }

            if (existing._count.testCases === 0) {
                await prisma.problemTestCase.createMany({
                    data: testCases.map((tc) => ({ ...tc, problemId: existing.id })),
                    skipDuplicates: true,
                });
                console.log(`  added ${testCases.length} test cases (problem had none)`);
            }
        }

        if (seed.slug === "two-sum") await fixTwoSumHiddenCase(existing.id);
    }

    console.log(`\nSeed finished: ${created} created, ${skipped} skipped, ${problems.length - created - skipped} kept as-is.`);
};

main()
    .catch((error) => {
        console.error("Seed failed:", error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
