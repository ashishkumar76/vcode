import { isPending } from "../../utils/format";
import { outputsMatch } from "../../utils/outputCompare";

export const MAX_CASES = 6;

// Build the editable case list from the problem's public sample test cases.
export const casesFromSamples = (samples = []) =>
    samples.length
        ? samples.map((tc, i) => ({ key: `s${tc.id}`, input: tc.input, originalInput: tc.input, expected: tc.expectedOutput, sample: i + 1 }))
        : [{ key: "c1", input: "", originalInput: null, expected: null, sample: null }];

// Expected output is only known while a sample case is unchanged.
export const expectedFor = (c) => (c.sample && c.input === c.originalInput ? c.expected : null);

// Overall result of a Run across all cases.
export const summarizeRun = (result) => {
    if (!result?.runs?.length) return null;
    const { runs, cases } = result;
    if (runs.some((r) => isPending(r.status))) return { status: "RUNNING" };

    const compile = runs.find((r) => r.status === "COMPILATION_ERROR");
    if (compile) return { status: "COMPILATION_ERROR", compileOutput: compile.compileOutput };

    const failedIndex = runs.findIndex((r) => r.status !== "ACCEPTED");
    if (failedIndex >= 0) return { status: runs[failedIndex].status, failedIndex };

    const checked = runs.map((r, i) => (cases[i].expected == null ? null : outputsMatch(r.stdout, cases[i].expected)));
    const wrongIndex = checked.findIndex((c) => c === false);
    if (wrongIndex >= 0) return { status: "WRONG_ANSWER", failedIndex: wrongIndex };
    if (checked.some((c) => c === true)) return { status: "ACCEPTED" };
    return { status: "FINISHED" };
};

export const caseState = (run, expected) => {
    if (!run || isPending(run.status)) return "pending";
    if (run.status !== "ACCEPTED") return "fail";
    if (expected == null) return "neutral";
    return outputsMatch(run.stdout, expected) ? "pass" : "fail";
};

