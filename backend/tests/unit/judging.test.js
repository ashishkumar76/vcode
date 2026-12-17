import { test } from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL ??= "postgresql://unused@localhost:5432/unused";
process.env.JWT_SECRET ??= "unit-test-secret";

const { normalizeOutput, outputsMatch } = await import("../../utils/outputCompare.js");
const { mapJudge0Status, toExecutionFields } = await import("../../services/judge0Service.js");
const { calculateFinalStatus, toPublicSubmission } = await import("../../services/submissionJudgeService.js");
const { computeStreaks } = await import("../../services/profileService.js");

test("output comparison ignores trailing whitespace and trailing newlines only", () => {
    assert.ok(outputsMatch("0 1\n", "0 1"));
    assert.ok(outputsMatch("0 1  \r\n\n", "0 1"));
    assert.ok(outputsMatch("1 6\n8 10\n", "1 6\n8 10"));
    assert.equal(outputsMatch("0  1", "0 1"), false);
    assert.equal(outputsMatch(" 0 1", "0 1"), false);
    assert.equal(outputsMatch("1 0", "0 1"), false);
    assert.equal(normalizeOutput(null), "");
});

test("Judge0 status mapping", () => {
    assert.equal(mapJudge0Status(1), "RUNNING");
    assert.equal(mapJudge0Status(2), "RUNNING");
    assert.equal(mapJudge0Status(3), "ACCEPTED");
    assert.equal(mapJudge0Status(4), "WRONG_ANSWER");
    assert.equal(mapJudge0Status(5), "TIME_LIMIT_EXCEEDED");
    assert.equal(mapJudge0Status(6), "COMPILATION_ERROR");
    for (const id of [7, 8, 9, 10, 11, 12, 14]) assert.equal(mapJudge0Status(id), "RUNTIME_ERROR");
    assert.equal(mapJudge0Status(13), "INTERNAL_ERROR");
    assert.equal(mapJudge0Status(undefined), "INTERNAL_ERROR");
    assert.equal(mapJudge0Status(11, { memoryKb: 127000, memoryLimitKb: 128000 }), "MEMORY_LIMIT_EXCEEDED");
    assert.equal(mapJudge0Status(11, { memoryKb: 9000, memoryLimitKb: 128000 }), "RUNTIME_ERROR");
});

test("execution fields convert seconds to ms", () => {
    const f = toExecutionFields({ status: { id: 3 }, stdout: "x", time: "0.012", memory: 3456 });
    assert.equal(f.runtimeMs, 12);
    assert.equal(f.memoryKb, 3456);
    assert.equal(f.status, "ACCEPTED");
});

test("final verdict aggregation", () => {
    assert.equal(calculateFinalStatus([]), "INTERNAL_ERROR");
    assert.equal(calculateFinalStatus(["ACCEPTED", "ACCEPTED"]), "ACCEPTED");
    assert.equal(calculateFinalStatus(["ACCEPTED", "RUNNING"]), "RUNNING");
    assert.equal(calculateFinalStatus(["ACCEPTED", "WRONG_ANSWER", "TIME_LIMIT_EXCEEDED"]), "WRONG_ANSWER");
    assert.equal(calculateFinalStatus(["TIME_LIMIT_EXCEEDED", "WRONG_ANSWER"]), "TIME_LIMIT_EXCEEDED");
    assert.equal(calculateFinalStatus(["WRONG_ANSWER", "COMPILATION_ERROR"]), "COMPILATION_ERROR");
    assert.notEqual(calculateFinalStatus(["ACCEPTED", "INTERNAL_ERROR"]), "ACCEPTED");
});

test("public submission never exposes hidden test data or tokens", () => {
    const pub = toPublicSubmission({
        id: 1, problemId: 1, language: "cpp", status: "WRONG_ANSWER", runtimeMs: 5, memoryKb: 100,
        compileOutput: null, stderr: null, createdAt: new Date(), sourceCode: "secret", judgeToken: "tok",
        testResults: [
            { status: "ACCEPTED", judgeToken: "a", stdout: "0 1", stderr: null, runtimeMs: 1, memoryKb: 1,
                testCase: { order: 1, isHidden: false, input: "4\n2 7 11 15\n9\n", expectedOutput: "0 1" } },
            { status: "WRONG_ANSWER", judgeToken: "b", stdout: "hidden-out", stderr: "hidden-err", runtimeMs: 1, memoryKb: 1,
                testCase: { order: 2, isHidden: true, input: "HIDDEN INPUT", expectedOutput: "HIDDEN EXPECTED" } },
        ],
    });
    const json = JSON.stringify(pub);
    for (const leaked of ["HIDDEN INPUT", "HIDDEN EXPECTED", "hidden-out", "hidden-err", "tok", "secret"]) {
        assert.equal(json.includes(leaked), false, `leaked ${leaked}`);
    }
    assert.equal(pub.passedTestCases, 1);
    assert.equal(pub.totalTestCases, 2);
    assert.deepEqual(pub.firstFailedTest, { index: 2, isHidden: true, status: "WRONG_ANSWER" });
    assert.equal(pub.testCaseResults[0].input, "4\n2 7 11 15\n9\n");
});

test("streak calculation on UTC days", () => {
    const today = new Date("2026-12-16T10:00:00Z");
    assert.deepEqual(computeStreaks([], today), { current: 0, longest: 0 });
    assert.deepEqual(computeStreaks(["2026-12-14", "2026-12-15", "2026-12-16"], today), { current: 3, longest: 3 });
    assert.deepEqual(computeStreaks(["2026-12-14", "2026-12-15"], today), { current: 2, longest: 2 });
    assert.deepEqual(computeStreaks(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-10"], today), { current: 0, longest: 3 });
});
