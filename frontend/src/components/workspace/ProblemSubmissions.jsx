import { useState } from "react";
import { Link } from "react-router-dom";
import { getMySubmissions } from "../../services/submissionApi";
import useAsync from "../../hooks/useAsync";
import { VerdictBadge } from "../ui/Badges";
import Pagination from "../ui/Pagination";
import { LoadingState, ErrorState, EmptyState } from "../ui/StateMessage";
import { formatMemory, formatRuntime, languageLabel, timeAgo, formatDateTime } from "../../utils/format";

export default function ProblemSubmissions({ problemId, refreshKey, currentUser }) {
    const [page, setPage] = useState(1);
    const { data, loading, error, reload } = useAsync(
        () => (currentUser ? getMySubmissions({ problemId, page, limit: 10 }) : Promise.resolve(null)),
        [problemId, page, refreshKey, currentUser?.id]
    );

    if (!currentUser) {
        return <EmptyState compact icon="lock" title="Log in to see your submissions" action={<Link className="btn btn-primary btn-sm" to="/login">Log in</Link>} />;
    }
    if (loading && !data) return <LoadingState compact label="Loading submissions…" />;
    if (error) return <ErrorState compact message={error} onRetry={reload} />;

    const submissions = data?.submissions ?? [];
    if (submissions.length === 0) {
        return <EmptyState compact icon="history" title="No submissions yet" message="Submit a solution and it will appear here with its verdict." />;
    }

    return (
        <div>
            <ul className="mini-history">
                {submissions.map((s) => (
                    <li key={s.id}>
                        <Link to={`/submissions/${s.id}`} className="mini-history-item">
                            <span className="mini-history-main">
                                <VerdictBadge status={s.status} />
                                <span className="muted" title={formatDateTime(s.createdAt)}>{timeAgo(s.createdAt)}</span>
                            </span>
                            <span className="mini-history-meta">
                                <span>{languageLabel(s.language)}</span>
                                <span>{s.passedTestCases}/{s.totalTestCases} tests</span>
                                <span>{formatRuntime(s.runtimeMs)}</span>
                                <span>{formatMemory(s.memoryKb)}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </div>
    );
}
