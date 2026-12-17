import { useState } from "react";
import { Link } from "react-router-dom";
import { isPending, formatMemory, formatRuntime, verdictMeta, languageLabel } from "../../utils/format";
import Icon from "../ui/Icon";
import Spinner from "../ui/Spinner";

function CaseChip({ result, selected, onSelect }) {
    const passed = result.status === "ACCEPTED";
    const pending = isPending(result.status);
    const label = `${result.isHidden ? "Hidden test" : "Test"} ${result.index}: ${pending ? "running" : verdictMeta(result.status).label}`;
    return (
        <button
            type="button"
            className={`case-chip ${pending ? "is-pending" : passed ? "is-pass" : "is-fail"}${selected ? " is-selected" : ""}`}
            onClick={onSelect}
            aria-pressed={selected}
            aria-label={label}
            title={label}
        >
            {pending ? <Spinner size={12} /> : <Icon name={passed ? "check" : "x"} size={13} strokeWidth={2.4} />}
            <span>{result.index}</span>
            {result.isHidden && <Icon name="lock" size={11} />}
        </button>
    );
}

export default function SubmissionResult({ submission, error, showLink = true }) {
    const [selected, setSelected] = useState(null);

    if (error) return <div className="alert alert-error" role="alert">{error}</div>;
    if (!submission) return <p className="console-empty">Submit your solution to judge it against every test case, including hidden ones. Each submission is saved to your history.</p>;

    const pending = isPending(submission.status);
    const meta = verdictMeta(submission.status);
    const results = submission.testCaseResults || [];
    const total = submission.totalTestCases || results.length;
    const passed = submission.passedTestCases || 0;
    const done = results.filter((r) => !isPending(r.status)).length;

    const defaultIndex = submission.firstFailedTest?.index ?? results.find((r) => !r.isHidden)?.index ?? null;
    const activeIndex = selected ?? defaultIndex;
    const active = results.find((r) => r.index === activeIndex);

    return (
        <div className="submission-result">
            <div className="result-head">
                {pending ? (
                    <strong className="result-verdict text-info"><Spinner size={16} /> Judging {done}/{total}</strong>
                ) : (
                    <strong className={`result-verdict text-${meta.tone === "neutral" ? "muted" : meta.tone}`}>{meta.label}</strong>
                )}
                <span className="result-metric">Passed <b>{passed} / {total}</b></span>
                {!pending && <span className="result-metric">Max runtime <b>{formatRuntime(submission.runtimeMs)}</b></span>}
                {!pending && <span className="result-metric">Peak memory <b>{formatMemory(submission.memoryKb)}</b></span>}
            </div>

            <div className={`result-progress${!pending && passed < total ? " is-failed" : ""}`} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={passed} aria-label="Test cases passed">
                <span style={{ width: `${total ? (passed / total) * 100 : 0}%` }} />
            </div>

            <p className="result-sub">
                <span>Submission <span className="mono">#{submission.id}</span> in {languageLabel(submission.language)}</span>
                {showLink && !pending && <Link to={`/submissions/${submission.id}`}>Open submission details</Link>}
            </p>

            {submission.compileOutput && (
                <div className="result-block">
                    <span className="example-label">Compiler output</span>
                    <pre className="code-block result-error">{submission.compileOutput}</pre>
                </div>
            )}

            {results.length > 0 && (
                <>
                    <div className="case-chips" role="group" aria-label="Test case results">
                        {results.map((r) => (
                            <CaseChip key={r.index} result={r} selected={r.index === activeIndex} onSelect={() => setSelected(r.index)} />
                        ))}
                    </div>

                    {active && !isPending(active.status) && (
                        <div className="case-detail">
                            <div className="row-between">
                                <strong>{active.isHidden ? "Hidden test" : "Test"} {active.index}</strong>
                                <span className="muted case-detail-metrics">
                                    {verdictMeta(active.status).label} in {formatRuntime(active.runtimeMs)}, {formatMemory(active.memoryKb)}
                                </span>
                            </div>
                            {active.isHidden ? (
                                <p className="muted case-hidden-note">
                                    <Icon name="lock" size={14} /> Input and expected output for hidden tests are not shown. Re-check edge cases such as
                                    empty input, duplicates, negative values and the largest allowed sizes.
                                </p>
                            ) : (
                                <div className="case-io">
                                    <div><span className="example-label">stdin</span><pre className="code-block">{active.input}</pre></div>
                                    <div><span className="example-label">Expected</span><pre className="code-block">{active.expectedOutput}</pre></div>
                                    <div><span className="example-label">Your output</span><pre className={`code-block${active.status !== "ACCEPTED" ? " result-diff" : ""}`}>{active.stdout || "(no output)"}</pre></div>
                                    {active.stderr && <div className="case-io-wide"><span className="example-label">stderr</span><pre className="code-block result-error">{active.stderr}</pre></div>}
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
