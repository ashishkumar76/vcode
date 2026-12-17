import { Link, useParams } from "react-router-dom";
import { getMySubmissionById } from "../services/submissionApi";
import useAsync from "../hooks/useAsync";
import useDocumentTitle from "../hooks/useDocumentTitle";
import SubmissionResult from "../components/workspace/SubmissionResult";
import { DifficultyBadge } from "../components/ui/Badges";
import { LoadingState, ErrorState } from "../components/ui/StateMessage";
import Icon from "../components/ui/Icon";
import { formatDateTime, languageLabel } from "../utils/format";
import "./ProblemWorkspace.css";
import "./SubmissionDetail.css";

export default function SubmissionDetail() {
    const { submissionId } = useParams();
    useDocumentTitle(`Submission #${submissionId}`);
    const { data: submission, loading, error, reload } = useAsync(() => getMySubmissionById(submissionId), [submissionId]);

    if (loading && !submission) return <LoadingState label="Loading submission…" />;
    if (error) {
        return (
            <div className="container page">
                <ErrorState title="Submission unavailable" message={error} onRetry={reload} />
                <p style={{ textAlign: "center" }}><Link to="/submissions">Back to my submissions</Link></p>
            </div>
        );
    }

    return (
        <div className="container page submission-detail">
            <Link to="/submissions" className="back-link"><Icon name="arrowLeft" size={15} /> My submissions</Link>

            <header className="submission-detail-head">
                <div>
                    <h1>Submission #{submission.id}</h1>
                    <p className="muted">
                        <Link to={`/problems/${submission.problem.slug}`}>{submission.problem.title}</Link> in {languageLabel(submission.language)}, submitted {formatDateTime(submission.createdAt)}
                    </p>
                </div>
                <div className="row">
                    <DifficultyBadge difficulty={submission.problem.difficulty} />
                    <Link to={`/problems/${submission.problem.slug}`} className="btn btn-secondary btn-sm">Open problem</Link>
                </div>
            </header>

            <section className="panel panel-pad">
                <SubmissionResult submission={submission} showLink={false} />
            </section>

            <section className="panel">
                <div className="panel-header">
                    <h2 className="panel-title">Source code</h2>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard?.writeText(submission.sourceCode)}>Copy code</button>
                </div>
                <pre className="code-block submission-source">{submission.sourceCode}</pre>
            </section>
        </div>
    );
}
