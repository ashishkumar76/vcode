import Icon from "../ui/Icon";
import { MAX_CASES, expectedFor } from "./testCases";

export default function TestcasePanel({ cases, active, onSelect, onChange, onAdd, onRemove, onRestore, hasSamples }) {
    const current = cases[active] ?? cases[0];
    const edited = current?.sample && current.input !== current.originalInput;

    return (
        <div className="testcases">
            <div className="case-tabs" role="tablist" aria-label="Test cases">
                {cases.map((c, i) => (
                    <div key={c.key} className="case-tab-wrap">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={i === active}
                            className="case-tab"
                            onClick={() => onSelect(i)}
                        >
                            Case {i + 1}
                        </button>
                        {cases.length > 1 && i === active && (
                            <button type="button" className="case-tab-remove" onClick={() => onRemove(i)} aria-label={`Remove case ${i + 1}`} title="Remove this case">
                                <Icon name="x" size={12} strokeWidth={2.2} />
                            </button>
                        )}
                    </div>
                ))}
                {cases.length < MAX_CASES && (
                    <button type="button" className="case-tab case-tab-add" onClick={onAdd} aria-label="Add a test case (copies the current one)" title="Add a test case">
                        <Icon name="plus" size={14} />
                    </button>
                )}
                {hasSamples && (
                    <button type="button" className="btn btn-ghost btn-sm case-restore" onClick={onRestore} title="Restore the original sample test cases">
                        <Icon name="reset" size={13} /> Restore samples
                    </button>
                )}
            </div>

            {current && (
                <div className="case-editor">
                    <label htmlFor="case-input" className="field-label">
                        Input (stdin)
                        {current.sample && !edited && <span className="case-meta">Sample {current.sample}: output is checked</span>}
                        {edited && <span className="case-meta case-meta-warn">Edited: expected output unknown</span>}
                        {!current.sample && <span className="case-meta">Custom case: output is shown, not checked</span>}
                    </label>
                    <textarea
                        id="case-input"
                        className="textarea mono"
                        value={current.input}
                        onChange={(e) => onChange(active, e.target.value)}
                        spellCheck={false}
                        rows={5}
                        placeholder="Type the input your program reads from stdin"
                    />
                    {expectedFor(current) != null && (
                        <div className="case-expected">
                            <span className="example-label">Expected output</span>
                            <pre className="code-block">{expectedFor(current)}</pre>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
