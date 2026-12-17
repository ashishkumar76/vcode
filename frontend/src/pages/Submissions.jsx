import { Link, useSearchParams } from "react-router-dom";
import { getMySubmissions } from "../services/submissionApi";
import useAsync from "../hooks/useAsync";
import useDocumentTitle from "../hooks/useDocumentTitle";
import PageHeader from "../components/ui/PageHeader";
import Pagination from "../components/ui/Pagination";
import { VerdictBadge, DifficultyBadge } from "../components/ui/Badges";
import { LoadingState, ErrorState, EmptyState } from "../components/ui/StateMessage";
import { VERDICTS, formatDateTime, formatMemory, formatRuntime, languageLabel } from "../utils/format";

const STATUS_OPTIONS = ["ACCEPTED", "WRONG_ANSWER", "COMPILATION_ERROR", "RUNTIME_ERROR", "TIME_LIMIT_EXCEEDED", "MEMORY_LIMIT_EXCEEDED", "INTERNAL_ERROR"];

export default function Submissions() {
    useDocumentTitle("My submissions");
    const [params, setParams] = useSearchParams();
    const page = Math.max(1, Number(params.get("page")) || 1);
    const status = params.get("status") || "";

    const { data, loading, error, reload } = useAsync(() => getMySubmissions({ page, limit: 20, ...(status ? { status } : {}) }), [page, status]);

    const setParam = (key, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value); else next.delete(key);
        if (key !== "page") next.delete("page");
        setParams(next, { replace: true });
    };

    const submissions = data?.submissions ?? [];

    return (
        <div className="container page">
            <PageHeader
                title="My submissions"
                description="Every solution you submitted for judging. Run code executions are not saved here."
                actions={
                    <label className="field">
                        <span className="visually-hidden">Filter by verdict</span>
                        <select className="select" value={status} onChange={(e) => setParam("status", e.target.value)}>
                            <option value="">All verdicts</option>
                            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{VERDICTS[s].label}</option>)}
                        </select>
                    </label>
                }
            />

            {loading && !data ? (
                <LoadingState label="Loading submissions…" />
            ) : error ? (
                <ErrorState message={error} onRetry={reload} />
            ) : submissions.length === 0 ? (
                <EmptyState
                    icon="history"
                    title={status ? "No submissions with this verdict" : "You haven't submitted anything yet"}
                    message={status ? "Choose a different verdict filter." : "Open a problem, write a solution and select Submit solution."}
                    action={<Link to="/problems" className="btn btn-primary">Browse problems</Link>}
                />
            ) : (
                <>
                    <div className="panel">
                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th scope="col">ID</th>
                                        <th scope="col">Problem</th>
                                        <th scope="col">Verdict</th>
                                        <th scope="col">Tests</th>
                                        <th scope="col">Language</th>
                                        <th scope="col">Runtime</th>
                                        <th scope="col">Memory</th>
                                        <th scope="col">Submitted</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {submissions.map((s) => (
                                        <tr key={s.id}>
                                            <td className="cell-mono"><Link to={`/submissions/${s.id}`}>#{s.id}</Link></td>
                                            <td>
                                                <div className="row" style={{ gap: "var(--space-2)", flexWrap: "nowrap" }}>
                                                    <Link to={`/problems/${s.problem.slug}`}>{s.problem.title}</Link>
                                                    <DifficultyBadge difficulty={s.problem.difficulty} />
                                                </div>
                                            </td>
                                            <td><Link to={`/submissions/${s.id}`} aria-label={`Open submission ${s.id}`}><VerdictBadge status={s.status} /></Link></td>
                                            <td className="cell-mono">{s.passedTestCases}/{s.totalTestCases}</td>
                                            <td>{languageLabel(s.language)}</td>
                                            <td className="cell-mono">{formatRuntime(s.runtimeMs)}</td>
                                            <td className="cell-mono">{formatMemory(s.memoryKb)}</td>
                                            <td className="cell-muted" style={{ whiteSpace: "nowrap" }}>{formatDateTime(s.createdAt)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={(p) => setParam("page", String(p))} />
                </>
            )}
        </div>
    );
}
