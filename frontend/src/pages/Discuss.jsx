import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getDiscussions, createDiscussion } from "../services/discussionApi";
import { getProblems } from "../services/problemApi";
import { useAuth } from "../context/AuthContext";
import useAsync from "../hooks/useAsync";
import useDebouncedValue from "../hooks/useDebouncedValue";
import useDocumentTitle from "../hooks/useDocumentTitle";
import PageHeader from "../components/ui/PageHeader";
import Pagination from "../components/ui/Pagination";
import Icon from "../components/ui/Icon";
import { DifficultyBadge } from "../components/ui/Badges";
import { LoadingState, ErrorState, EmptyState } from "../components/ui/StateMessage";
import { getErrorMessage } from "../utils/errors";
import { timeAgo, formatDateTime } from "../utils/format";
import "./Discuss.css";

function NewDiscussionForm({ problems, defaultProblemId, onCancel, onCreated }) {
    const [form, setForm] = useState({ title: "", content: "", problemId: defaultProblemId || "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();
        if (form.title.trim().length < 5) return setError("Give your post a title of at least 5 characters.");
        if (form.content.trim().length < 10) return setError("Write at least 10 characters in the body.");
        setSaving(true);
        setError("");
        try {
            const created = await createDiscussion({
                title: form.title.trim(),
                content: form.content.trim(),
                problemId: form.problemId ? Number(form.problemId) : null,
            });
            onCreated(created);
        } catch (err) {
            setError(getErrorMessage(err, "Your post could not be published."));
            setSaving(false);
        }
    };

    return (
        <form className="panel panel-pad discuss-form" onSubmit={onSubmit} noValidate>
            <h2 className="panel-title">Start a discussion</h2>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            <div className="field">
                <label className="field-label" htmlFor="d-title">Title</label>
                <input id="d-title" name="title" className="input" maxLength={150} value={form.title} onChange={onChange} placeholder="For example: Why does my sliding window miss the last character?" />
            </div>
            <div className="field">
                <label className="field-label" htmlFor="d-problem">Related problem (optional)</label>
                <select id="d-problem" name="problemId" className="select" value={form.problemId} onChange={onChange}>
                    <option value="">General discussion</option>
                    {problems.map((p) => <option key={p.id} value={p.id}>{p.id}. {p.title}</option>)}
                </select>
            </div>
            <div className="field">
                <label className="field-label" htmlFor="d-content">Details</label>
                <textarea id="d-content" name="content" className="textarea" rows={7} maxLength={10000} value={form.content} onChange={onChange} placeholder="Describe your question or approach. Paste code if it helps." />
                <span className="field-hint">{form.content.length} / 10,000 characters. Please don't post full solutions to unsolved problems in titles.</span>
            </div>
            <div className="row" style={{ justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Publishing…" : "Publish discussion"}</button>
            </div>
        </form>
    );
}

export default function Discuss() {
    useDocumentTitle("Discuss");
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const page = Math.max(1, Number(params.get("page")) || 1);
    const problemId = params.get("problemId") || "";
    const [searchInput, setSearchInput] = useState(params.get("search") || "");
    const search = useDebouncedValue(searchInput.trim(), 300);
    const [composing, setComposing] = useState(params.get("new") === "1");

    const setParam = (changes) => {
        const next = new URLSearchParams(params);
        Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        if (!("page" in changes)) next.delete("page");
        setParams(next, { replace: true });
    };

    useEffect(() => {
        if ((params.get("search") || "") !== search) setParam({ search });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const list = useAsync(
        () => getDiscussions({ page, limit: 15, ...(params.get("search") ? { search: params.get("search") } : {}), ...(problemId ? { problemId } : {}) }),
        [page, params.get("search"), problemId]
    );
    const problems = useAsync(() => getProblems({ limit: 100 }).then((d) => d.problems), []);
    const filterProblem = problems.data?.find((p) => String(p.id) === problemId);

    const discussions = list.data?.discussions ?? [];

    return (
        <div className="container page discuss-page">
            <PageHeader
                title="Discuss"
                description="Ask about a problem, share an approach or help someone debug."
                actions={
                    currentUser ? (
                        !composing && <button type="button" className="btn btn-primary" onClick={() => setComposing(true)}><Icon name="plus" size={16} /> New discussion</button>
                    ) : (
                        <Link to="/login" state={{ from: { pathname: "/discuss" } }} className="btn btn-secondary">Log in to post</Link>
                    )
                }
            />

            {composing && currentUser && (
                <NewDiscussionForm
                    problems={problems.data ?? []}
                    defaultProblemId={problemId}
                    onCancel={() => setComposing(false)}
                    onCreated={(d) => navigate(`/discuss/${d.id}`)}
                />
            )}

            <div className="discuss-toolbar">
                <div className="filter-search discuss-search">
                    <label htmlFor="discuss-search" className="visually-hidden">Search discussions</label>
                    <Icon name="search" size={16} className="filter-search-icon" />
                    <input id="discuss-search" type="search" className="input" placeholder="Search titles and posts" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                </div>
                <label className="field">
                    <span className="visually-hidden">Problem</span>
                    <select className="select" value={problemId} onChange={(e) => setParam({ problemId: e.target.value })}>
                        <option value="">All problems</option>
                        {(problems.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.id}. {p.title}</option>)}
                    </select>
                </label>
            </div>

            {filterProblem && (
                <p className="discuss-filter-note">
                    Showing discussions about <Link to={`/problems/${filterProblem.slug}`}>{filterProblem.title}</Link>.{" "}
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setParam({ problemId: "" })}>Show all</button>
                </p>
            )}

            {list.loading && !list.data ? (
                <LoadingState label="Loading discussions…" />
            ) : list.error ? (
                <ErrorState message={list.error} onRetry={list.reload} />
            ) : discussions.length === 0 ? (
                <EmptyState
                    icon="message"
                    title={params.get("search") || problemId ? "No discussions match" : "No discussions yet"}
                    message={currentUser ? "Start the first one: ask a question or share how you approached a problem." : "Log in to start the first discussion."}
                    action={currentUser && !composing && <button type="button" className="btn btn-primary" onClick={() => setComposing(true)}>New discussion</button>}
                />
            ) : (
                <>
                    <ul className="discuss-list">
                        {discussions.map((d) => (
                            <li key={d.id}>
                                <Link to={`/discuss/${d.id}`} className="discuss-item">
                                    <div className="discuss-item-main">
                                        <h2>{d.title}</h2>
                                        <p>{d.preview}</p>
                                        <div className="discuss-item-meta">
                                            <span>{d.author.name}{d.author.role === "ADMIN" && <span className="badge badge-info discuss-admin">Admin</span>}</span>
                                            <span title={formatDateTime(d.createdAt)}>{timeAgo(d.createdAt)}</span>
                                            {d.problem && <span className="discuss-problem">{d.problem.title} <DifficultyBadge difficulty={d.problem.difficulty} /></span>}
                                        </div>
                                    </div>
                                    <span className="discuss-replies" aria-label={`${d.replyCount} replies`}>
                                        <Icon name="message" size={15} /> {d.replyCount}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <Pagination page={list.data.pagination.page} totalPages={list.data.pagination.totalPages} onChange={(p) => setParam({ page: String(p) })} />
                </>
            )}
        </div>
    );
}
