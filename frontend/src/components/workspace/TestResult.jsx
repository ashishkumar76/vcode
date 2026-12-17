import { useState } from "react";
import { isPending, formatMemory, formatRuntime, verdictMeta } from "../../utils/format";
import { summarizeRun, caseState } from "./testCases";
import Icon from "../ui/Icon";
import Spinner from "../ui/Spinner";

export default function TestResult({ result, error }) {
    const [selected, setSelected] = useState(null);

    if (error) return <div className="alert alert-error" role="alert">{error}</div>;
    if (!result) {
        return (
            <p className="console-empty">
                Press <strong>Run code</strong> to try your program on the test cases in the Testcase tab. Sample cases are checked against their
                expected output. Runs are not saved as submissions.
            </p>
        );
    }

    const summary = summarizeRun(result);
    if (!summary || summary.status === "RUNNING") {
        const done = result.runs?.filter((r) => !isPending(r.status)).length ?? 0;
        return <div className="console-pending"><Spinner label={`Running ${done}/${result.cases.length} cases…`} /></div>;
    }

    const label = summary.status === "FINISHED" ? "Finished" : verdictMeta(summary.status).label;
    const tone = summary.status === "ACCEPTED" ? "success" : summary.status === "FINISHED" ? "info" : verdictMeta(summary.status).tone;
    const runtimes = result.runs.map((r) => r.runtimeMs).filter((v) => v != null);
    const activeIndex = selected ?? summary.failedIndex ?? 0;
    const run = result.runs[activeIndex];
    const testCase = result.cases[activeIndex];

    return (
        <div className="test-result">
            <div className="result-head">
                <strong className={`result-verdict text-${tone === "neutral" ? "muted" : tone}`}>{label}</strong>
                {runtimes.length > 0 && <span className="result-metric">Runtime <b>{formatRuntime(Math.max(...runtimes))}</b></span>}
            </div>

            {summary.status === "COMPILATION_ERROR" ? (
                <div className="result-block">
                    <span className="example-label">Compiler output</span>
                    <pre className="code-block result-error">{summary.compileOutput || "Compilation failed."}</pre>
                </div>
            ) : (
                <>
                    <div className="case-tabs" role="tablist" aria-label="Case results">
                        {result.runs.map((r, i) => {
                            const state = caseState(r, result.cases[i].expected);
                            return (
                                <button
                                    key={i}
                                    type="button"
                                    role="tab"
                                    aria-selected={i === activeIndex}
                                    className={`case-tab case-${state}`}
                                    onClick={() => setSelected(i)}
                                >
                                    {state === "pass" && <Icon name="check" size={12} strokeWidth={2.6} />}
                                    {state === "fail" && <Icon name="x" size={12} strokeWidth={2.6} />}
                                    Case {i + 1}
                                </button>
                            );
                        })}
                    </div>

                    {run && (
                        <div className="case-io-stack">
                            {run.status !== "ACCEPTED" && (
                                <p className={`case-status text-${verdictMeta(run.status).tone === "neutral" ? "muted" : verdictMeta(run.status).tone}`}>
                                    {verdictMeta(run.status).label}
                                </p>
                            )}
                            <div><span className="example-label">Input</span><pre className="code-block">{testCase.input || " "}</pre></div>
                            <div>
                                <span className="example-label">Output</span>
                                <pre className={`code-block${caseState(run, testCase.expected) === "fail" ? " result-diff" : ""}`}>{run.stdout || "(no output)"}</pre>
                            </div>
                            {testCase.expected != null && (
                                <div><span className="example-label">Expected</span><pre className="code-block">{testCase.expected}</pre></div>
                            )}
                            {run.stderr && (
                                <div><span className="example-label">stderr</span><pre className="code-block result-error">{run.stderr}</pre></div>
                            )}
                            <p className="case-metrics muted">Runtime {formatRuntime(run.runtimeMs)}, memory {formatMemory(run.memoryKb)}</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
