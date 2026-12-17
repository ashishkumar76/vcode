import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getProblemTestCases, createProblemTestCase, updateProblemTestCase, deleteProblemTestCase } from "../../services/testCaseApi";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import PageHeader from "../../components/ui/PageHeader";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Icon from "../../components/ui/Icon";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/StateMessage";
import { getErrorMessage } from "../../utils/errors";
import "./Admin.css";

const emptyForm = { input: "", expectedOutput: "", isHidden: false, order: "" };

export default function AdminTestCases() {
    const { problemId } = useParams();
    const location = useLocation();
    useDocumentTitle("Test cases");
    const { data, loading, error, reload } = useAsync(() => getProblemTestCases(problemId), [problemId]);

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [message, setMessage] = useState(location.state?.created ? { type: "success", text: "Problem created. Add its test cases below." } : null);

    const startEdit = (tc) => {
        setEditingId(tc.id);
        setForm({ input: tc.input, expectedOutput: tc.expectedOutput, isHidden: tc.isHidden, order: String(tc.order) });
        setMessage(null);
        document.getElementById("tc-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const resetForm = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!form.expectedOutput.trim()) {
            setMessage({ type: "error", text: "Expected output is required." });
            return;
        }
        if (form.order !== "" && (!Number.isInteger(Number(form.order)) || Number(form.order) < 0)) {
            setMessage({ type: "error", text: "Order must be a whole number of zero or more." });
            return;
        }
        setSaving(true);
        setMessage(null);
        const payload = {
            input: form.input,
            expectedOutput: form.expectedOutput,
            isHidden: form.isHidden,
            ...(form.order !== "" && { order: Number(form.order) }),
        };
        try {
            if (editingId) await updateProblemTestCase(problemId, editingId, payload);
            else await createProblemTestCase(problemId, payload);
            setMessage({ type: "success", text: editingId ? "Test case updated." : "Test case added." });
            resetForm();
            reload();
        } catch (err) {
            setMessage({ type: "error", text: getErrorMessage(err, "The test case could not be saved.") });
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async () => {
        setDeleting(true);
        try {
            await deleteProblemTestCase(problemId, toDelete.id);
            setMessage({ type: "success", text: "Test case deleted." });
            if (editingId === toDelete.id) resetForm();
            reload();
        } catch (err) {
            setMessage({ type: "error", text: getErrorMessage(err, "The test case could not be deleted.") });
        } finally {
            setDeleting(false);
            setToDelete(null);
        }
    };

    if (loading && !data) return <LoadingState label="Loading test cases…" />;
    if (error) return <ErrorState message={error} onRetry={reload} />;

    const { problem, testCases } = data;
    const hiddenCount = testCases.filter((t) => t.isHidden).length;

    return (
        <div className="admin-page">
            <Link to="/admin/problems" className="back-link"><Icon name="arrowLeft" size={15} /> All problems</Link>
            <PageHeader
                title={`Test cases: ${problem.title}`}
                description={`${testCases.length} total, ${hiddenCount} hidden. Visible cases are shown to users as samples; hidden cases only report pass or fail. Output is compared after trimming trailing whitespace on each line.`}
                actions={
                    <>
                        <Link to={`/problems/${problem.slug}`} className="btn btn-secondary">View problem</Link>
                        <Link to={`/admin/problems/${problem.id}/edit`} className="btn btn-ghost">Edit problem</Link>
                    </>
                }
            />

            {message && <div className={`alert alert-${message.type}`} role={message.type === "error" ? "alert" : "status"}>{message.text}</div>}

            <div className="admin-split">
                <section aria-label="Existing test cases">
                    {testCases.length === 0 ? (
                        <EmptyState icon="list" title="No test cases yet" message="Users cannot submit solutions to this problem until it has at least one test case." />
                    ) : (
                        <ol className="tc-list">
                            {testCases.map((tc) => (
                                <li key={tc.id} className="panel tc-item">
                                    <div className="tc-item-head">
                                        <div className="row" style={{ gap: 8 }}>
                                            <strong>Order {tc.order}</strong>
                                            <span className={`badge ${tc.isHidden ? "" : "badge-info"}`}>{tc.isHidden ? "Hidden" : "Sample"}</span>
                                            {tc.usedBySubmissions && <span className="badge" title="Used by past submissions, so it cannot be deleted">In use</span>}
                                        </div>
                                        <div className="admin-actions">
                                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(tc)}><Icon name="edit" size={14} /> Edit</button>
                                            <button
                                                type="button"
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => setToDelete(tc)}
                                                disabled={tc.usedBySubmissions}
                                                title={tc.usedBySubmissions ? "Used by past submissions; edit it or hide it instead" : "Delete"}
                                                aria-label={`Delete test case ${tc.order}`}
                                            >
                                                <Icon name="trash" size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="tc-io">
                                        <div><span className="example-label">Input</span><pre className="code-block">{tc.input || " "}</pre></div>
                                        <div><span className="example-label">Expected output</span><pre className="code-block">{tc.expectedOutput}</pre></div>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>

                <form id="tc-form" className="panel panel-pad admin-form-section admin-sticky" onSubmit={onSubmit} noValidate>
                    <h2>{editingId ? "Edit test case" : "Add a test case"}</h2>
                    <div className="field">
                        <label className="field-label" htmlFor="tc-input">Input (stdin)</label>
                        <textarea id="tc-input" className="textarea mono" rows={6} value={form.input} onChange={(e) => setForm((f) => ({ ...f, input: e.target.value }))} spellCheck={false} />
                    </div>
                    <div className="field">
                        <label className="field-label" htmlFor="tc-output">Expected output (stdout)</label>
                        <textarea id="tc-output" className="textarea mono" rows={4} value={form.expectedOutput} onChange={(e) => setForm((f) => ({ ...f, expectedOutput: e.target.value }))} spellCheck={false} />
                    </div>
                    <div className="form-grid">
                        <div className="field">
                            <label className="field-label" htmlFor="tc-order">Order</label>
                            <input id="tc-order" className="input" type="number" min={0} placeholder="Next" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))} />
                        </div>
                        <div className="field" style={{ alignContent: "end" }}>
                            <label className="checkbox">
                                <input type="checkbox" checked={form.isHidden} onChange={(e) => setForm((f) => ({ ...f, isHidden: e.target.checked }))} />
                                Hidden test case
                            </label>
                        </div>
                    </div>
                    <div className="row" style={{ justifyContent: "flex-end" }}>
                        {editingId && <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel edit</button>}
                        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : editingId ? "Save test case" : "Add test case"}</button>
                    </div>
                </form>
            </div>

            <ConfirmDialog
                open={Boolean(toDelete)}
                title={`Delete test case ${toDelete?.order}?`}
                message="This cannot be undone."
                confirmLabel="Delete"
                busy={deleting}
                onCancel={() => setToDelete(null)}
                onConfirm={onDelete}
            />
        </div>
    );
}
