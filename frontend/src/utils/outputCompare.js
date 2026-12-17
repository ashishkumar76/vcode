// Same rule as the backend judge (backend/utils/outputCompare.js): unify line endings,
// ignore trailing whitespace on each line and trailing blank lines.
export const normalizeOutput = (text) =>
    String(text ?? "")
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.replace(/[ \t]+$/, ""))
        .join("\n")
        .replace(/\n+$/, "");

export const outputsMatch = (actual, expected) => normalizeOutput(actual) === normalizeOutput(expected);
