import "./JudgeDemo.css";

// Illustrative judge run (static content, animated once on load).
const CODE = [
    [["kw", "unordered_map"], ["p", "<"], ["kw", "int"], ["p", ", "], ["kw", "int"], ["p", "> seen;"]],
    [["kw", "for"], ["p", " ("], ["kw", "int"], ["p", " i = "], ["num", "0"], ["p", "; i < n; i++) {"]],
    [["p", "    "], ["kw", "int"], ["p", " need = target - nums[i];"]],
    [["p", "    "], ["kw", "if"], ["p", " (seen.count(need)) {"]],
    [["p", "        cout << seen[need] << "], ["str", "\" \""], ["p", " << i;"]],
    [["p", "        "], ["kw", "return"], ["p", " "], ["num", "0"], ["p", ";"]],
    [["p", "    }"]],
    [["p", "    seen[nums[i]] = i;"]],
    [["p", "}"]],
];

const TESTS = [
    { label: "Sample 1", ms: 3 },
    { label: "Sample 2", ms: 2 },
    { label: "Sample 3", ms: 2 },
    { label: "Hidden 4", ms: 4 },
    { label: "Hidden 5", ms: 3 },
];

export default function JudgeDemo() {
    return (
        <figure className="judge-demo" aria-label="Example: a Two Sum solution in C++ passing five test cases">
            <div className="judge-demo-bar">
                <span className="judge-demo-file">two_sum.cpp</span>
                <span className="judge-demo-lang">C++</span>
            </div>
            <pre className="judge-demo-code" aria-hidden="true">
                {CODE.map((line, i) => (
                    <span className="judge-demo-line" key={i}>
                        <span className="judge-demo-ln">{i + 12}</span>
                        {line.map(([t, text], j) => <span key={j} className={`tok-${t}`}>{text}</span>)}
                    </span>
                ))}
            </pre>
            <div className="judge-demo-tests">
                <ol>
                    {TESTS.map((t, i) => (
                        <li key={t.label} style={{ "--i": i }}>
                            <span className="judge-demo-check" aria-hidden="true" />
                            <span className="judge-demo-label">{t.label}</span>
                            <span className="judge-demo-ms">{t.ms} ms</span>
                        </li>
                    ))}
                </ol>
                <div className="judge-demo-verdict">
                    <strong>Accepted</strong>
                    <span>5 of 5 test cases passed</span>
                </div>
            </div>
        </figure>
    );
}
