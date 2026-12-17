// Normalises program output for comparison: unifies line endings, removes
// trailing whitespace on each line and ignores trailing blank lines.
// Leading whitespace and inner spacing are significant.
export const normalizeOutput = (text) =>
    String(text ?? "")
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.replace(/[ \t]+$/, ""))
        .join("\n")
        .replace(/\n+$/, "");

export const outputsMatch = (actual, expected) => normalizeOutput(actual) === normalizeOutput(expected);
