import { Link } from "react-router-dom";
import { getAdminDashboard } from "../../services/adminApi";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import PageHeader from "../../components/ui/PageHeader";
import BarList from "../../components/admin/BarList";
import { VerdictBadge, DifficultyBadge } from "../../components/ui/Badges";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/StateMessage";
import { VERDICTS, formatNumber, formatDateTime, languageLabel, LANGUAGES } from "../../utils/format";
import "./Admin.css";

const STATUS_ORDER = ["ACCEPTED", "WRONG_ANSWER", "COMPILATION_ERROR", "RUNTIME_ERROR", "TIME_LIMIT_EXCEEDED", "MEMORY_LIMIT_EXCEEDED", "INTERNAL_ERROR", "RUNNING"];

export default function AdminDashboard() {
    useDocumentTitle("Admin overview");
    const { data, loading, error, reload } = useAsync(getAdminDashboard, []);

    if (loading && !data) return <LoadingState label="Loading dashboard…" />;
    if (error) return <ErrorState message={error} onRetry={reload} />;

    const { overview, submissionStatusCounts, problemDifficultyCounts, languageCounts, recentSubmissions } = data;

    const statusItems = STATUS_ORDER.filter((s) => submissionStatusCounts[s]).map((s) => ({
        label: VERDICTS[s].label,
        value: submissionStatusCounts[s],
        tone: VERDICTS[s].tone,
    }));
    const difficultyItems = [
        { label: "Easy", value: problemDifficultyCounts.Easy || 0, tone: "success" },
        { label: "Medium", value: problemDifficultyCounts.Medium || 0, tone: "warning" },
        { label: "Hard", value: problemDifficultyCounts.Hard || 0, tone: "danger" },
    ];
    const languageItems = LANGUAGES.map((l) => ({ label: l.label, value: languageCounts[l.value] || 0 }));

    return (
        <div className="admin-page">
            <PageHeader
                title="Overview"
                description="Live numbers from the database. Run code executions are counted separately from judged submissions."
                actions={<button type="button" className="btn btn-secondary" onClick={reload}>Refresh</button>}
            />

            <dl className="admin-kpis">
                <div className="admin-kpi"><dt>Registered users</dt><dd>{formatNumber(overview.totalUsers)} <small>{formatNumber(overview.activeUsers)} active</small></dd></div>
                <div className="admin-kpi"><dt>Problems</dt><dd>{formatNumber(overview.totalProblems)}</dd></div>
                <div className="admin-kpi"><dt>Judged submissions</dt><dd>{formatNumber(overview.totalSubmissions)}</dd></div>
                <div className="admin-kpi"><dt>Accepted</dt><dd>{formatNumber(overview.acceptedSubmissions)}</dd></div>
                <div className="admin-kpi"><dt>Acceptance rate</dt><dd>{overview.acceptanceRate}%</dd></div>
                <div className="admin-kpi"><dt>Code runs</dt><dd>{formatNumber(overview.totalRuns)}</dd></div>
                <div className="admin-kpi"><dt>Discussions</dt><dd>{formatNumber(overview.totalDiscussions)}</dd></div>
                <div className="admin-kpi"><dt>Inactive users</dt><dd>{formatNumber(overview.totalUsers - overview.activeUsers)}</dd></div>
            </dl>

            <div className="admin-grid">
                <section className="panel panel-pad">
                    <h2 className="panel-title">Verdict distribution</h2>
                    <BarList items={statusItems} emptyText="No judged submissions yet." />
                </section>
                <section className="panel panel-pad">
                    <h2 className="panel-title">Problems by difficulty</h2>
                    <BarList items={difficultyItems} emptyText="No problems yet." />
                    <h2 className="panel-title">Submissions by language</h2>
                    <BarList items={languageItems} emptyText="No judged submissions yet." />
                </section>
            </div>

            <section className="panel">
                <div className="panel-header">
                    <h2 className="panel-title">Recent submissions</h2>
                </div>
                {recentSubmissions.length === 0 ? (
                    <EmptyState compact icon="history" title="No submissions yet" />
                ) : (
                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr><th>ID</th><th>User</th><th>Problem</th><th>Verdict</th><th>Language</th><th>Submitted</th></tr>
                            </thead>
                            <tbody>
                                {recentSubmissions.map((s) => (
                                    <tr key={s.id}>
                                        <td className="cell-mono">#{s.id}</td>
                                        <td>{s.user.name}</td>
                                        <td><div className="row" style={{ gap: 8, flexWrap: "nowrap" }}><Link to={`/problems/${s.problem.slug}`}>{s.problem.title}</Link><DifficultyBadge difficulty={s.problem.difficulty} /></div></td>
                                        <td><VerdictBadge status={s.status} /></td>
                                        <td>{languageLabel(s.language)}</td>
                                        <td className="cell-muted" style={{ whiteSpace: "nowrap" }}>{formatDateTime(s.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
