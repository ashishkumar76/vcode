import { useState } from "react";
import Icon from "../ui/Icon";
import { splitLines } from "../../utils/format";

const emptyExample = { input: "", output: "", explanation: "" };

const toFormState = (p) => ({
    title: p?.title ?? "",
    difficulty: p?.difficulty ?? "Easy",
    topic: p?.topic ?? "",
    tags: (p?.tags ?? []).join(", "),
    description: p?.description ?? "",
    examples: Array.isArray(p?.examples) && p.examples.length ? p.examples.map((e) => ({ ...emptyExample, ...e, explanation: e.explanation ?? "" })) : [],
    constraints: splitLines(p?.constraints).join("\n"),
    hints: splitLines(p?.hints).join("\n"),
    timeLimitMs: p?.timeLimitMs ?? 2000,
    memoryLimitKb: p?.memoryLimitKb ?? 128000,
});

const validate = (f) => {
    const e = {};
    if (f.title.trim().length < 3) e.title = "Title must contain at least 3 characters.";
    if (f.topic.trim().length < 2) e.topic = "Topic is required.";
    if (f.description.trim() && f.description.trim().length < 10) e.description = "Description must contain at least 10 characters.";
    const t = Number(f.timeLimitMs);
    if (!Number.isInteger(t) || t < 500 || t > 10000) e.timeLimitMs = "Between 500 and 10,000 ms.";
    const m = Number(f.memoryLimitKb);
    if (!Number.isInteger(m) || m < 32000 || m > 512000) e.memoryLimitKb = "Between 32,000 and 512,000 KB.";
    f.examples.forEach((ex, i) => {
        if (!ex.input.trim() || !ex.output.trim()) e[`example-${i}`] = "Each example needs an input and an output.";
    });
    return e;
};

export default function ProblemForm({ initial, submitLabel, onSubmit, onCancel }) {
    const [form, setForm] = useState(() => toFormState(initial));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const set = (name, value) => setForm((f) => ({ ...f, [name]: value }));
    const onChange = (e) => set(e.target.name, e.target.value);

    const setExample = (i, key, value) =>
        setForm((f) => ({ ...f, examples: f.examples.map((ex, j) => (j === i ? { ...ex, [key]: value } : ex)) }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        const found = validate(form);
        setErrors(found);
        if (Object.keys(found).length) {
            setFormError("Fix the highlighted fields before saving.");
            return;
        }
        setSaving(true);
        setFormError("");
        try {
            await onSubmit({
                title: form.title.trim(),
                difficulty: form.difficulty,
                topic: form.topic.trim(),
                tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
                description: form.description.trim() || null,
                examples: form.examples.length
                    ? form.examples.map((ex) => ({ input: ex.input.trim(), output: ex.output.trim(), ...(ex.explanation.trim() && { explanation: ex.explanation.trim() }) }))
                    : null,
                constraints: splitLines(form.constraints),
                hints: splitLines(form.hints),
                timeLimitMs: Number(form.timeLimitMs),
                memoryLimitKb: Number(form.memoryLimitKb),
            });
        } catch (err) {
            setFormError(err?.response?.data?.message || err.message || "Saving failed.");
            setSaving(false);
        }
    };

    const fieldProps = (name) => ({
        id: `pf-${name}`,
        name,
        value: form[name],
        onChange,
        "aria-invalid": Boolean(errors[name]),
        "aria-describedby": errors[name] ? `pf-${name}-error` : undefined,
    });
    const err = (name) => errors[name] && <span className="field-error" id={`pf-${name}-error`}>{errors[name]}</span>;

    return (
        <form className="admin-form" onSubmit={handleSubmit} noValidate>
            {formError && <div className="alert alert-error" role="alert">{formError}</div>}

            <section className="panel panel-pad admin-form-section">
                <h2>Basics</h2>
                <div className="form-grid">
                    <div className="field form-span">
                        <label className="field-label" htmlFor="pf-title">Title</label>
                        <input className="input" maxLength={120} {...fieldProps("title")} />
                        {err("title") || (!initial && <span className="field-hint">The URL is generated from the title and stays the same after later edits.</span>)}
                    </div>
                    <div className="field">
                        <label className="field-label" htmlFor="pf-difficulty">Difficulty</label>
                        <select className="select" {...fieldProps("difficulty")}>
                            <option>Easy</option><option>Medium</option><option>Hard</option>
                        </select>
                    </div>
                    <div className="field">
                        <label className="field-label" htmlFor="pf-topic">Topic</label>
                        <input className="input" maxLength={80} placeholder="Array" {...fieldProps("topic")} />
                        {err("topic")}
                    </div>
                    <div className="field form-span">
                        <label className="field-label" htmlFor="pf-tags">Tags</label>
                        <input className="input" placeholder="Array, Hash Table" {...fieldProps("tags")} />
                        <span className="field-hint">Separate tags with commas.</span>
                    </div>
                </div>
            </section>

            <section className="panel panel-pad admin-form-section">
                <h2>Statement</h2>
                <div className="field">
                    <label className="field-label" htmlFor="pf-description">Description</label>
                    <textarea className="textarea" rows={10} {...fieldProps("description")} />
                    {err("description") || <span className="field-hint">Leave a blank line between paragraphs. A paragraph whose first line ends with a colon (for example "Input format (stdin):") is shown as a highlighted block. Describe the exact stdin and stdout format.</span>}
                </div>
                <div className="form-grid">
                    <div className="field">
                        <label className="field-label" htmlFor="pf-constraints">Constraints</label>
                        <textarea className="textarea mono" rows={5} {...fieldProps("constraints")} />
                        <span className="field-hint">One per line.</span>
                    </div>
                    <div className="field">
                        <label className="field-label" htmlFor="pf-hints">Hints</label>
                        <textarea className="textarea" rows={5} {...fieldProps("hints")} />
                        <span className="field-hint">One per line. Each hint is hidden until the user opens it.</span>
                    </div>
                </div>
            </section>

            <section className="panel panel-pad admin-form-section">
                <div className="row-between">
                    <h2>Examples</h2>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => set("examples", [...form.examples, { ...emptyExample }])}>
                        <Icon name="plus" size={14} /> Add example
                    </button>
                </div>
                {form.examples.length === 0 && <p className="muted" style={{ fontSize: "var(--text-sm)" }}>No examples. Visible (non-hidden) test cases are also shown to users as samples.</p>}
                {form.examples.map((ex, i) => (
                    <div className="example-editor" key={i}>
                        <div className="row-between">
                            <strong>Example {i + 1}</strong>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => set("examples", form.examples.filter((_, j) => j !== i))}>
                                <Icon name="trash" size={14} /> Remove
                            </button>
                        </div>
                        {errors[`example-${i}`] && <span className="field-error">{errors[`example-${i}`]}</span>}
                        <div className="form-grid">
                            <div className="field">
                                <label className="field-label" htmlFor={`ex-in-${i}`}>Input</label>
                                <textarea id={`ex-in-${i}`} className="textarea mono" rows={3} value={ex.input} onChange={(e) => setExample(i, "input", e.target.value)} />
                            </div>
                            <div className="field">
                                <label className="field-label" htmlFor={`ex-out-${i}`}>Output</label>
                                <textarea id={`ex-out-${i}`} className="textarea mono" rows={3} value={ex.output} onChange={(e) => setExample(i, "output", e.target.value)} />
                            </div>
                            <div className="field form-span">
                                <label className="field-label" htmlFor={`ex-exp-${i}`}>Explanation (optional)</label>
                                <input id={`ex-exp-${i}`} className="input" value={ex.explanation} onChange={(e) => setExample(i, "explanation", e.target.value)} />
                            </div>
                        </div>
                    </div>
                ))}
            </section>

            <section className="panel panel-pad admin-form-section">
                <h2>Execution limits</h2>
                <div className="form-grid">
                    <div className="field">
                        <label className="field-label" htmlFor="pf-timeLimitMs">CPU time limit (ms)</label>
                        <input className="input" type="number" min={500} max={10000} step={100} {...fieldProps("timeLimitMs")} />
                        {err("timeLimitMs") || <span className="field-hint">Applied to every test case. Default 2000 ms.</span>}
                    </div>
                    <div className="field">
                        <label className="field-label" htmlFor="pf-memoryLimitKb">Memory limit (KB)</label>
                        <input className="input" type="number" min={32000} max={512000} step={1000} {...fieldProps("memoryLimitKb")} />
                        {err("memoryLimitKb") || <span className="field-hint">Default 128,000 KB.</span>}
                    </div>
                </div>
            </section>

            <div className="form-footer">
                <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
            </div>
        </form>
    );
}
