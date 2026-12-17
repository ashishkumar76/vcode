import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { getDiscussion, createReply, deleteDiscussion, deleteReply } from "../services/discussionApi";
import { useAuth } from "../context/AuthContext";
import useAsync from "../hooks/useAsync";
import useDocumentTitle from "../hooks/useDocumentTitle";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Icon from "../components/ui/Icon";
import { DifficultyBadge } from "../components/ui/Badges";
import { LoadingState, ErrorState } from "../components/ui/StateMessage";
import { getErrorMessage } from "../utils/errors";
import { formatDateTime, timeAgo } from "../utils/format";
import "./Discuss.css";

export default function DiscussionDetail() {
    const { discussionId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { currentUser, isAdmin } = useAuth();
    const { data: discussion, loading, error, reload, setData } = useAsync(() => getDiscussion(discussionId), [discussionId]);
    useDocumentTitle(discussion?.title || "Discussion");

    const [reply, setReply] = useState("");
    const [replyError, setReplyError] = useState("");
    const [posting, setPosting] = useState(false);
    const [confirm, setConfirm] = useState(null); // { type: "post" } | { type: "reply", id }
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");

    const canModify = (authorId) => currentUser && (currentUser.id === authorId || isAdmin);

    const onReply = async (e) => {
        e.preventDefault();
        if (reply.trim().length < 2) return setReplyError("Write a reply first.");
        setPosting(true);
        setReplyError("");
        try {
            const created = await createReply(discussionId, reply.trim());
            setData((d) => ({ ...d, replies: [...d.replies, created] }));
            setReply("");
        } catch (err) {
            setReplyError(getErrorMessage(err, "Your reply could not be posted."));
        } finally {
            setPosting(false);
        }
    };

    const onConfirmDelete = async () => {
        setDeleting(true);
        setActionError("");
        try {
            if (confirm.type === "post") {
                await deleteDiscussion(discussionId);
                navigate("/discuss", { replace: true });
                return;
            }
            await deleteReply(confirm.id);
            setData((d) => ({ ...d, replies: d.replies.filter((r) => r.id !== confirm.id) }));
            setConfirm(null);
        } catch (err) {
            setActionError(getErrorMessage(err, "Delete failed."));
            setConfirm(null);
        } finally {
            setDeleting(false);
        }
    };

    if (loading && !discussion) return <LoadingState label="Loading discussion…" />;
    if (error) {
        return (
            <div className="container page">
                <ErrorState title="Discussion unavailable" message={error} onRetry={reload} />
                <p style={{ textAlign: "center" }}><Link to="/discuss">Back to discussions</Link></p>
            </div>
        );
    }

    return (
        <div className="container page discussion-page">
            <Link to="/discuss" className="back-link"><Icon name="arrowLeft" size={15} /> All discussions</Link>

            {actionError && <div className="alert alert-error" role="alert">{actionError}</div>}

            <article className="panel panel-pad discussion-post">
                <header className="discussion-head">
                    <h1>{discussion.title}</h1>
                    <div className="discuss-item-meta">
                        <span>{discussion.author.name}{discussion.author.role === "ADMIN" && <span className="badge badge-info discuss-admin">Admin</span>}</span>
                        <span title={formatDateTime(discussion.createdAt)}>{timeAgo(discussion.createdAt)}</span>
                        {discussion.problem && (
                            <Link to={`/problems/${discussion.problem.slug}`} className="discuss-problem">
                                {discussion.problem.title} <DifficultyBadge difficulty={discussion.problem.difficulty} />
                            </Link>
                        )}
                    </div>
                </header>
                <div className="discussion-body">{discussion.content}</div>
                {canModify(discussion.author.id) && (
                    <div className="row">
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirm({ type: "post" })}>
                            <Icon name="trash" size={14} /> Delete discussion
                        </button>
                    </div>
                )}
            </article>

            <section className="discussion-replies" aria-labelledby="replies-heading">
                <h2 id="replies-heading">{discussion.replies.length} {discussion.replies.length === 1 ? "reply" : "replies"}</h2>

                {discussion.replies.length > 0 && (
                    <ol className="reply-list">
                        {discussion.replies.map((r) => (
                            <li key={r.id} className="reply">
                                <div className="discuss-item-meta">
                                    <strong>{r.author.name}</strong>
                                    {r.author.role === "ADMIN" && <span className="badge badge-info discuss-admin">Admin</span>}
                                    <span title={formatDateTime(r.createdAt)}>{timeAgo(r.createdAt)}</span>
                                    {canModify(r.author.id) && (
                                        <button type="button" className="btn btn-ghost btn-sm reply-delete" onClick={() => setConfirm({ type: "reply", id: r.id })} aria-label="Delete reply">
                                            <Icon name="trash" size={14} />
                                        </button>
                                    )}
                                </div>
                                <p className="reply-body">{r.content}</p>
                            </li>
                        ))}
                    </ol>
                )}

                {currentUser ? (
                    <form className="panel panel-pad reply-form" onSubmit={onReply} noValidate>
                        <label htmlFor="reply" className="field-label">Your reply</label>
                        {replyError && <div className="alert alert-error" role="alert">{replyError}</div>}
                        <textarea id="reply" className="textarea" rows={4} maxLength={5000} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Share an idea, ask a follow-up or point out a bug." />
                        <div className="row" style={{ justifyContent: "flex-end" }}>
                            <button type="submit" className="btn btn-primary" disabled={posting}>{posting ? "Posting…" : "Post reply"}</button>
                        </div>
                    </form>
                ) : (
                    <p className="panel panel-pad muted">
                        <Link to="/login" state={{ from: location }}>Log in</Link> to reply.
                    </p>
                )}
            </section>

            <ConfirmDialog
                open={Boolean(confirm)}
                title={confirm?.type === "post" ? "Delete this discussion?" : "Delete this reply?"}
                message={confirm?.type === "post" ? "The discussion and all of its replies will be permanently removed." : "This reply will be permanently removed."}
                confirmLabel="Delete"
                busy={deleting}
                onCancel={() => setConfirm(null)}
                onConfirm={onConfirmDelete}
            />
        </div>
    );
}
