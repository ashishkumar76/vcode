import { useEffect, useState } from "react";
import { getAdminUsers, updateAdminUserStatus } from "../../services/adminApi";
import { useAuth } from "../../context/AuthContext";
import useAsync from "../../hooks/useAsync";
import useDebouncedValue from "../../hooks/useDebouncedValue";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Icon from "../../components/ui/Icon";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/StateMessage";
import { getErrorMessage } from "../../utils/errors";
import { formatDate } from "../../utils/format";
import "./Admin.css";

export default function AdminUsers() {
    useDocumentTitle("Manage users");
    const { currentUser } = useAuth();
    const [searchInput, setSearchInput] = useState("");
    const search = useDebouncedValue(searchInput.trim(), 300);
    const [role, setRole] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [pending, setPending] = useState(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState(null);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => setPage(1), [search, role, status]);

    const { data, loading, error, reload, setData } = useAsync(
        () => getAdminUsers({ page, limit: 20, ...(search && { search }), ...(role && { role }), ...(status && { status }) }),
        [page, search, role, status]
    );

    const confirmToggle = async () => {
        setBusy(true);
        setMessage(null);
        try {
            const res = await updateAdminUserStatus(pending.id, !pending.isActive);
            setData((d) => ({ ...d, users: d.users.map((u) => (u.id === res.user.id ? { ...u, ...res.user } : u)) }));
            setMessage({ type: "success", text: `${res.user.name} was ${res.user.isActive ? "activated" : "deactivated"}.` });
        } catch (err) {
            setMessage({ type: "error", text: getErrorMessage(err, "Status could not be changed.") });
        } finally {
            setBusy(false);
            setPending(null);
        }
    };

    const users = data?.users ?? [];

    return (
        <div className="admin-page">
            <PageHeader title="Users" description="Deactivated accounts cannot log in and their existing sessions stop working immediately." />

            <div className="admin-toolbar">
                <div className="filter-search">
                    <label htmlFor="user-search" className="visually-hidden">Search users</label>
                    <Icon name="search" size={16} className="filter-search-icon" />
                    <input id="user-search" type="search" className="input" placeholder="Search by name or email" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                </div>
                <label className="field"><span className="visually-hidden">Role</span>
                    <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="">All roles</option><option value="USER">Users</option><option value="ADMIN">Admins</option>
                    </select>
                </label>
                <label className="field"><span className="visually-hidden">Status</span>
                    <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="">Any status</option><option value="active">Active</option><option value="inactive">Deactivated</option>
                    </select>
                </label>
            </div>

            {message && <div className={`alert alert-${message.type}`} role={message.type === "error" ? "alert" : "status"}>{message.text}</div>}

            {loading && !data ? (
                <LoadingState label="Loading users…" />
            ) : error ? (
                <ErrorState message={error} onRetry={reload} />
            ) : users.length === 0 ? (
                <EmptyState icon="users" title="No users match" message="Try another search or filter." />
            ) : (
                <>
                    <div className="panel">
                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Submissions</th><th>Joined</th><th><span className="visually-hidden">Actions</span></th></tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => {
                                        const isSelf = u.id === currentUser.id;
                                        const protectedAdmin = u.role === "ADMIN" && u.isActive;
                                        return (
                                            <tr key={u.id}>
                                                <td><strong>{u.name}</strong>{isSelf && <span className="muted"> (you)</span>}</td>
                                                <td className="cell-muted">{u.email}</td>
                                                <td><span className={`badge ${u.role === "ADMIN" ? "badge-info" : ""}`}>{u.role === "ADMIN" ? "Admin" : "User"}</span></td>
                                                <td><span className={`badge badge-dot ${u.isActive ? "badge-success" : "badge-danger"}`}>{u.isActive ? "Active" : "Deactivated"}</span></td>
                                                <td className="cell-mono">{u.submissionCount}</td>
                                                <td className="cell-muted" style={{ whiteSpace: "nowrap" }}>{formatDate(u.createdAt)}</td>
                                                <td>
                                                    <div className="admin-actions">
                                                        {u.isActive ? (
                                                            <button
                                                                type="button"
                                                                className="btn btn-danger btn-sm"
                                                                disabled={isSelf || protectedAdmin}
                                                                title={isSelf ? "You cannot deactivate your own account" : protectedAdmin ? "Admin accounts are protected" : undefined}
                                                                onClick={() => setPending(u)}
                                                            >
                                                                Deactivate
                                                            </button>
                                                        ) : (
                                                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPending(u)}>Activate</button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
                </>
            )}

            <ConfirmDialog
                open={Boolean(pending)}
                title={pending?.isActive ? `Deactivate ${pending?.name}?` : `Activate ${pending?.name}?`}
                message={pending?.isActive ? "They will be signed out and unable to log in until reactivated. Their submissions are kept." : "They will be able to log in again."}
                confirmLabel={pending?.isActive ? "Deactivate" : "Activate"}
                tone={pending?.isActive ? "danger" : "primary"}
                busy={busy}
                onCancel={() => setPending(null)}
                onConfirm={confirmToggle}
            />
        </div>
    );
}
