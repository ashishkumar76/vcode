import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminProblems } from "../../services/adminApi";
import { deleteProblem } from "../../services/problemApi";
import useAsync from "../../hooks/useAsync";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Icon from "../../components/ui/Icon";
import { DifficultyBadge } from "../../components/ui/Badges";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/StateMessage";
import { getErrorMessage } from "../../utils/errors";
import "./Admin.css";

export default function AdminProblems() {
    useDocumentTitle("Manage problems");
    const [searchInput, setSearchInput] = useState("");
    const search = useDebouncedValue(searchInput.trim(), 300);
    const [page, setPage] = useState(1);
    const [toDelete, setToDelete] = useState(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState(null);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => setPage(1), [search]);

    const { data, loading, error, reload } = useAsync(() => getAdminProblems({ page, limit: 20, ...(search && { search }) }), [page, search]);

    const onDelete = async () => {
        setBusy(true);
        setMessage(null);
        try {
            await deleteProblem(toDelete.id);
            setMessage({ type: "success", text: `"${toDelete.title}" was deleted.` });
            reload();
        } catch (err) {
            setMessage({ type: "error", text: getErrorMessage(err, "The problem could not be deleted.") });
        } finally {
            setBusy(false);
            setToDelete(null);
        }
    };

    const problems = data?.problems ?? [];

    return (
        <div className="admin-page">
            <PageHeader
                title="Problems"
                description="Create and edit problems and their test cases. Problems with judged submissions cannot be deleted."
                actions={<Link to="/admin/problems/new" className="btn btn-primary"><Icon name="plus" size={16} /> New problem</Link>}
            />

            <div className="filter-search">
                <label htmlFor="admin-problem-search" className="visually-hidden">Search problems</label>
                <Icon name="search" size={16} className="filter-search-icon" />
                <input id="admin-problem-search" type="search" className="input" placeholder="Search by title, topic or tag" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
            </div>

            {message && <div className={`alert alert-${message.type}`} role={message.type === "error" ? "alert" : "status"}>{message.text}</div>}

            {loading && !data ? (
                <LoadingState label="Loading problems…" />
            ) : error ? (
                <ErrorState message={error} onRetry={reload} />
            ) : problems.length === 0 ? (
                <EmptyState icon="list" title={search ? "No problems match" : "No problems yet"} action={<Link to="/admin/problems/new" className="btn btn-primary">Create a problem</Link>} />
            ) : (
                <>
                    <div className="panel">
                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr><th>#</th><th>Title</th><th>Difficulty</th><th>Topic</th><th>Test cases</th><th>Submissions</th><th><span className="visually-hidden">Actions</span></th></tr>
                                </thead>
                                <tbody>
                                    {problems.map((p) => (
                                        <tr key={p.id}>
                                            <td className="cell-mono">{p.id}</td>
                                            <td><Link to={`/problems/${p.slug}`}>{p.title}</Link><div className="cell-muted cell-mono" style={{ fontSize: "0.72rem" }}>/{p.slug}</div></td>
                                            <td><DifficultyBadge difficulty={p.difficulty} /></td>
                                            <td className="cell-muted">{p.topic}</td>
                                            <td>
                                                {p.testCaseCount === 0
                                                    ? <span className="badge badge-warning">None</span>
                                                    : <span className="cell-mono">{p.testCaseCount} <span className="cell-muted">({p.hiddenTestCaseCount} hidden)</span></span>}
                                            </td>
                                            <td className="cell-mono">{p.submissionCount}</td>
                                            <td>
                                                <div className="admin-actions">
                                                    <Link to={`/admin/problems/${p.id}/test-cases`} className="btn btn-secondary btn-sm">Test cases</Link>
                                                    <Link to={`/admin/problems/${p.id}/edit`} className="btn btn-ghost btn-sm" aria-label={`Edit ${p.title}`}><Icon name="edit" size={15} /></Link>
                                                    <button type="button" className="btn btn-ghost btn-sm" aria-label={`Delete ${p.title}`} onClick={() => setToDelete(p)}><Icon name="trash" size={15} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
                </>
            )}

            <ConfirmDialog
                open={Boolean(toDelete)}
                title={`Delete "${toDelete?.title}"?`}
                message="The problem, its test cases and its custom runs are removed permanently. Problems with judged submissions are protected and will not be deleted."
                confirmLabel="Delete problem"
                busy={busy}
                onCancel={() => setToDelete(null)}
                onConfirm={onDelete}
            />
        </div>
    );
}
