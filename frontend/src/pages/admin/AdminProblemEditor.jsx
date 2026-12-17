import { Link, useNavigate, useParams } from "react-router-dom";
import ProblemForm from "../../components/admin/ProblemForm";
import PageHeader from "../../components/ui/PageHeader";
import { LoadingState, ErrorState } from "../../components/ui/StateMessage";
import { createProblem, updateProblem } from "../../services/problemApi";
import { getAdminProblem } from "../../services/adminApi";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import "./Admin.css";

export default function AdminProblemEditor() {
    const { problemId } = useParams();
    const isEdit = Boolean(problemId);
    const navigate = useNavigate();
    useDocumentTitle(isEdit ? "Edit problem" : "New problem");

    const { data: problem, loading, error, reload } = useAsync(() => (isEdit ? getAdminProblem(problemId) : Promise.resolve(null)), [problemId]);

    if (isEdit && loading && !problem) return <LoadingState label="Loading problem…" />;
    if (isEdit && error) return <ErrorState message={error} onRetry={reload} />;

    const onSubmit = async (data) => {
        if (isEdit) {
            await updateProblem(problem.id, data);
            navigate("/admin/problems", { replace: true });
        } else {
            const res = await createProblem(data);
            navigate(`/admin/problems/${res.problem.id}/test-cases`, { replace: true, state: { created: true } });
        }
    };

    return (
        <div className="admin-page">
            <PageHeader
                title={isEdit ? `Edit: ${problem.title}` : "New problem"}
                description={isEdit ? `URL: /problems/${problem.slug}` : "After saving you'll add test cases. A problem needs at least one test case before it can be submitted."}
                actions={isEdit && <Link to={`/admin/problems/${problem.id}/test-cases`} className="btn btn-secondary">Manage test cases</Link>}
            />
            <ProblemForm
                key={problem?.id ?? "new"}
                initial={problem}
                submitLabel={isEdit ? "Save changes" : "Create problem"}
                onSubmit={onSubmit}
                onCancel={() => navigate("/admin/problems")}
            />
        </div>
    );
}
