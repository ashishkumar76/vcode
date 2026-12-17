import { Link } from "react-router-dom";
import { DifficultyBadge } from "../ui/Badges";
import Icon from "../ui/Icon";
import { formatMemory, formatNumber, formatPercent, splitLines } from "../../utils/format";

// Renders description text: blank lines separate paragraphs; a paragraph whose first line
// ends with ":" becomes a small labelled block (e.g. "Input format (stdin):").
function Description({ text }) {
    if (!text) return <p className="muted">No description provided.</p>;
    const blocks = text.split(/\n\s*\n/);
    return blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.length > 1 && lines[0].trim().endsWith(":")) {
            return (
                <div key={i} className="statement-format">
                    <h3>{lines[0].trim().replace(/:$/, "")}</h3>
                    {lines.slice(1).map((l, j) => <p key={j}>{l}</p>)}
                </div>
            );
        }
        return <p key={i} className="statement-para">{block}</p>;
    });
}

export default function ProblemStatement({ problem, onUseSample }) {
    const examples = Array.isArray(problem.examples) ? problem.examples : [];
    const constraints = splitLines(problem.constraints);
    const hints = splitLines(problem.hints);

    return (
        <article className="statement">
            <header className="statement-head">
                <h1>{problem.id}. {problem.title}</h1>
                <div className="statement-meta">
                    <DifficultyBadge difficulty={problem.difficulty} />
                    <span className="badge">{problem.topic}</span>
                    {problem.userStatus === "solved" && <span className="badge badge-success badge-dot">Solved</span>}
                    {problem.userStatus === "attempted" && <span className="badge badge-warning badge-dot">Attempted</span>}
                </div>
                <dl className="statement-facts">
                    <div><dt>Acceptance</dt><dd>{formatPercent(problem.stats?.acceptanceRate)}</dd></div>
                    <div><dt>Submissions</dt><dd>{formatNumber(problem.stats?.totalSubmissions)}</dd></div>
                    <div><dt>Time limit</dt><dd>{(problem.timeLimitMs / 1000).toFixed(1)} s</dd></div>
                    <div><dt>Memory limit</dt><dd>{formatMemory(problem.memoryLimitKb)}</dd></div>
                </dl>
            </header>

            <section className="statement-section">
                <Description text={problem.description} />
            </section>

            {examples.length > 0 && (
                <section className="statement-section">
                    <h2>Examples</h2>
                    {examples.map((ex, i) => (
                        <div className="example" key={i}>
                            <h3>Example {i + 1}</h3>
                            <div className="example-grid">
                                <div><span className="example-label">Input</span><pre className="code-block">{ex.input}</pre></div>
                                <div><span className="example-label">Output</span><pre className="code-block">{ex.output}</pre></div>
                            </div>
                            {ex.explanation && <p className="example-expl"><strong>Explanation:</strong> {ex.explanation}</p>}
                        </div>
                    ))}
                </section>
            )}

            {problem.sampleTestCases?.length > 0 && (
                <section className="statement-section">
                    <h2>Sample test cases</h2>
                    <p className="muted statement-note">
                        These are judged exactly as shown. {problem.totalTestCases - problem.sampleTestCases.length > 0 &&
                            `${problem.totalTestCases - problem.sampleTestCases.length} more hidden test case${problem.totalTestCases - problem.sampleTestCases.length === 1 ? " is" : "s are"} used when you submit.`}
                    </p>
                    {problem.sampleTestCases.map((tc, i) => (
                        <div className="example" key={tc.id}>
                            <div className="row-between">
                                <h3>Sample {i + 1}</h3>
                                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onUseSample(tc.input)}>
                                    Use as test case
                                </button>
                            </div>
                            <div className="example-grid">
                                <div><span className="example-label">stdin</span><pre className="code-block">{tc.input}</pre></div>
                                <div><span className="example-label">Expected stdout</span><pre className="code-block">{tc.expectedOutput}</pre></div>
                            </div>
                        </div>
                    ))}
                </section>
            )}

            {constraints.length > 0 && (
                <section className="statement-section">
                    <h2>Constraints</h2>
                    <ul className="statement-list">
                        {constraints.map((c, i) => <li key={i}><code>{c}</code></li>)}
                    </ul>
                </section>
            )}

            {problem.tags?.length > 0 && (
                <section className="statement-section">
                    <h2>Tags</h2>
                    <div className="tag-list">
                        {problem.tags.map((t) => <Link key={t} className="tag" to={`/problems?tag=${encodeURIComponent(t)}`}>{t}</Link>)}
                    </div>
                </section>
            )}

            {hints.length > 0 && (
                <section className="statement-section">
                    <h2>Hints</h2>
                    {hints.map((h, i) => (
                        <details key={i} className="hint">
                            <summary>Hint {i + 1}</summary>
                            <p>{h}</p>
                        </details>
                    ))}
                </section>
            )}

            <section className="statement-section statement-discuss">
                <Icon name="message" size={18} />
                <p>
                    Stuck or want to compare approaches?{" "}
                    <Link to={`/discuss?problemId=${problem.id}`}>See discussions for this problem</Link>
                </p>
            </section>
        </article>
    );
}
