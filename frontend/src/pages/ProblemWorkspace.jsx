import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getProblemBySlug } from "../services/problemApi";
import { runCodeBatch, getRunStatus, submitCodeForJudge, getJudgeStatus } from "../services/submissionApi";
import { useAuth } from "../context/AuthContext";
import useAsync from "../hooks/useAsync";
import useMediaQuery from "../hooks/useMediaQuery";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { getErrorMessage, isCanceled } from "../utils/errors";
import { isPending } from "../utils/format";
import { pollUntil } from "../utils/poll";
import { STARTER_CODE } from "../components/workspace/starterCode";
import ProblemStatement from "../components/workspace/ProblemStatement";
import ProblemSubmissions from "../components/workspace/ProblemSubmissions";
import EditorPanel from "../components/workspace/EditorPanel";
import TestcasePanel from "../components/workspace/TestcasePanel";
import TestResult from "../components/workspace/TestResult";
import { MAX_CASES, casesFromSamples, expectedFor, summarizeRun } from "../components/workspace/testCases";
import SubmissionResult from "../components/workspace/SubmissionResult";
import Icon from "../components/ui/Icon";
import Spinner from "../components/ui/Spinner";
import { LoadingState, ErrorState } from "../components/ui/StateMessage";
import "./ProblemWorkspace.css";

const LANG_KEY = "vcode:language";
const SPLIT_KEY = "vcode:split";
const EDITOR_SPLIT_KEY = "vcode:editor-split";
const EDITOR_SPLIT_MIN = 0.25;
const EDITOR_SPLIT_MAX = 0.85;
const EDITOR_SPLIT_DEFAULT = 0.62;
const clampEditorSplit = (v) => Math.min(EDITOR_SPLIT_MAX, Math.max(EDITOR_SPLIT_MIN, v));
const draftKey = (problemId, language) => `vcode:draft:${problemId}:${language}`;

const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } },
    remove(key) { try { localStorage.removeItem(key); } catch { /* ignore */ } },
};

let caseCounter = 0;

export default function ProblemWorkspace() {
    const { problemSlug } = useParams();
    const location = useLocation();
    const { currentUser } = useAuth();
    const isDesktop = useMediaQuery("(min-width: 1024px)");

    const { data: problem, loading, error, reload } = useAsync(() => getProblemBySlug(problemSlug), [problemSlug, currentUser?.id]);
    useDocumentTitle(problem?.title || "Problem");

    const [language, setLanguage] = useState(() => storage.get(LANG_KEY) || "cpp");
    const [code, setCode] = useState("");

    // Testcase console
    const [cases, setCases] = useState([]);
    const [activeCase, setActiveCase] = useState(0);

    const [leftTab, setLeftTab] = useState("description");
    const [consoleTab, setConsoleTab] = useState("testcase"); // testcase | result | submit
    const [mobileView, setMobileView] = useState("problem");
    const [maximized, setMaximized] = useState(false);
    const [split, setSplit] = useState(() => Number(storage.get(SPLIT_KEY)) || 44);
    const [editorSplit, setEditorSplit] = useState(() => clampEditorSplit(Number(storage.get(EDITOR_SPLIT_KEY)) || EDITOR_SPLIT_DEFAULT));

    const [runResult, setRunResult] = useState(null); // { cases: [{input, expected}], runs: [...] }
    const [runError, setRunError] = useState("");
    const [submission, setSubmission] = useState(null);
    const [submitError, setSubmitError] = useState("");
    const [busy, setBusy] = useState(null); // "run" | "submit" | null
    const [historyKey, setHistoryKey] = useState(0);

    const pollAbort = useRef(null);
    const workspaceRef = useRef(null);
    const codePaneRef = useRef(null);
    const actionBarRef = useRef(null);

    // Latest values for Run/Submit. Keyboard shortcuts registered inside Monaco can hold an
    // older handler, so the handlers read state from here instead of their closure.
    const latest = useRef({});
    useEffect(() => {
        latest.current = { code, language, cases, problem, currentUser, busy, isDesktop };
    });

    // Load the saved draft (or starter code) whenever the problem or language changes.
    useEffect(() => {
        if (!problem) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCode(storage.get(draftKey(problem.id, language)) ?? STARTER_CODE[language]);
    }, [problem, language]);

    // Reset per-problem state when navigating to another problem.
    useEffect(() => {
        if (!problem) return;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCases(casesFromSamples(problem.sampleTestCases));
        setActiveCase(0);
        setRunResult(null);
        setSubmission(null);
        setRunError("");
        setSubmitError("");
        setConsoleTab("testcase");
    }, [problem?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => () => pollAbort.current?.abort(), []);

    const handleCodeChange = (value) => {
        latest.current = { ...latest.current, code: value }; // visible to shortcuts before the next render
        setCode(value);
        if (problem) storage.set(draftKey(problem.id, language), value);
    };

    const handleLanguageChange = (value) => {
        setLanguage(value);
        storage.set(LANG_KEY, value);
    };

    const handleReset = () => {
        if (!problem) return;
        storage.remove(draftKey(problem.id, language));
        setCode(STARTER_CODE[language]);
    };

    // ---- Test cases ----
    const updateCase = (index, input) => {
        setCases((cs) => cs.map((c, i) => (i === index ? { ...c, input } : c)));
        latest.current = { ...latest.current, cases: latest.current.cases?.map((c, i) => (i === index ? { ...c, input } : c)) };
    };

    const addCase = () => {
        if (cases.length >= MAX_CASES) return;
        caseCounter += 1;
        const copyFrom = cases[activeCase]?.input ?? "";
        setCases((cs) => [...cs, { key: `c${caseCounter}`, input: copyFrom, originalInput: null, expected: null, sample: null }]);
        setActiveCase(cases.length);
    };

    const removeCase = (index) => {
        if (cases.length <= 1) return;
        setCases((cs) => cs.filter((_, i) => i !== index));
        setActiveCase((a) => Math.max(0, a >= index ? a - 1 : a));
    };

    const restoreSamples = () => {
        setCases(casesFromSamples(problem?.sampleTestCases));
        setActiveCase(0);
    };

    // "Use as test case" from the statement: select the matching sample, or add a new case.
    const useSampleInput = (input) => {
        const index = cases.findIndex((c) => c.input === input);
        if (index >= 0) setActiveCase(index);
        else if (cases.length < MAX_CASES) {
            caseCounter += 1;
            setCases((cs) => [...cs, { key: `c${caseCounter}`, input, originalInput: null, expected: null, sample: null }]);
            setActiveCase(cases.length);
        }
        setConsoleTab("testcase");
        if (!isDesktop) setMobileView("code");
    };

    const startPolling = () => {
        pollAbort.current?.abort();
        pollAbort.current = new AbortController();
        return pollAbort.current.signal;
    };

    const showResults = (tab) => {
        setConsoleTab(tab);
        if (!latest.current.isDesktop) setMobileView("result");
    };

    // Run: execute the code on every case in the Testcase tab and compare with expected output.
    const handleRun = useCallback(async () => {
        const { code, language, cases, problem, currentUser, busy } = latest.current;
        if (!currentUser || !problem || busy) return;
        if (!code.trim()) { setRunError("Write some code before running it."); setRunResult(null); showResults("result"); return; }

        const snapshot = cases.map((c) => ({ input: c.input, expected: expectedFor(c) }));
        setBusy("run");
        setRunError("");
        setRunResult({ cases: snapshot, runs: snapshot.map(() => ({ status: "RUNNING" })) });
        showResults("result");

        const signal = startPolling();
        try {
            const { runs } = await runCodeBatch({ problemId: problem.id, language, sourceCode: code, inputs: snapshot.map((c) => c.input) });
            setRunResult({ cases: snapshot, runs });

            await Promise.all(
                runs.map((started, index) =>
                    isPending(started.status)
                        ? pollUntil(() => getRunStatus(started.id, { signal }).then((r) => r.submission), {
                            isDone: (s) => !isPending(s.status),
                            onUpdate: (s) => setRunResult((prev) => (prev ? { ...prev, runs: prev.runs.map((r, i) => (i === index ? s : r)) } : prev)),
                            signal,
                            timeoutMs: 90000,
                        })
                        : started
                )
            );
        } catch (err) {
            if (!isCanceled(err)) setRunError(getErrorMessage(err, "Your code could not be run."));
        } finally {
            setBusy(null);
        }
    }, []);

    // Submit: judge against every test case (including hidden ones) and save to history.
    const handleSubmit = useCallback(async () => {
        const { code, language, problem, currentUser, busy } = latest.current;
        if (!currentUser || !problem || busy) return;
        if (!code.trim()) { setSubmitError("Write some code before submitting."); showResults("submit"); return; }

        setBusy("submit");
        setSubmitError("");
        setSubmission(null);
        showResults("submit");

        const signal = startPolling();
        try {
            const { submission: started } = await submitCodeForJudge({ problemId: problem.id, language, sourceCode: code });
            setSubmission(started);
            let final = started;
            if (isPending(started.status)) {
                final = await pollUntil(() => getJudgeStatus(started.id, { signal }).then((r) => r.submission), {
                    isDone: (s) => !isPending(s.status),
                    onUpdate: setSubmission,
                    signal,
                    timeoutMs: 120000,
                });
            }
            setHistoryKey((k) => k + 1);
            if (final.status === "ACCEPTED" && problem.userStatus !== "solved") reload();
        } catch (err) {
            if (!isCanceled(err)) setSubmitError(getErrorMessage(err, "Your solution could not be submitted."));
        } finally {
            setBusy(null);
        }
    }, [reload]);

    // ---- Desktop splitters ----
    const startDrag = (event) => {
        event.preventDefault();
        const container = workspaceRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        // Keep at least ~480px for the code pane so its toolbar and buttons always fit.
        const maxPct = Math.max(40, Math.min(65, ((rect.width - 480) / rect.width) * 100));
        const move = (e) => {
            const pct = ((e.clientX - rect.left) / rect.width) * 100;
            setSplit(Math.min(maxPct, Math.max(28, pct)));
        };
        const up = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            document.body.classList.remove("is-resizing");
            setSplit((s) => { storage.set(SPLIT_KEY, String(Math.round(s))); return s; });
        };
        document.body.classList.add("is-resizing");
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };

    const onSplitterKey = (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            setSplit((s) => {
                const next = Math.min(65, Math.max(28, s + (e.key === "ArrowLeft" ? -2 : 2)));
                storage.set(SPLIT_KEY, String(next));
                return next;
            });
        }
    };

    const startEditorDrag = (event) => {
        event.preventDefault();
        const pane = codePaneRef.current;
        if (!pane) return;
        const rect = pane.getBoundingClientRect();
        const usable = rect.height - (actionBarRef.current?.offsetHeight || 0);
        let latestSplit = editorSplit;
        const move = (e) => {
            latestSplit = clampEditorSplit((e.clientY - rect.top) / usable);
            setEditorSplit(latestSplit);
        };
        const up = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            document.body.classList.remove("is-resizing-rows");
            storage.set(EDITOR_SPLIT_KEY, latestSplit.toFixed(3));
        };
        document.body.classList.add("is-resizing-rows");
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };

    const onEditorSplitterKey = (e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Home") {
            e.preventDefault();
            setEditorSplit((s) => {
                const next = e.key === "Home" ? EDITOR_SPLIT_DEFAULT : clampEditorSplit(s + (e.key === "ArrowUp" ? -0.04 : 0.04));
                storage.set(EDITOR_SPLIT_KEY, next.toFixed(3));
                return next;
            });
        }
    };

    const resetEditorSplit = () => {
        setEditorSplit(EDITOR_SPLIT_DEFAULT);
        storage.set(EDITOR_SPLIT_KEY, String(EDITOR_SPLIT_DEFAULT));
    };

    if (loading && !problem) return <LoadingState label="Loading problem…" />;
    if (error) {
        return (
            <div className="container page">
                <ErrorState title="Problem unavailable" message={error} onRetry={reload} />
                <p style={{ textAlign: "center" }}><Link to="/problems">Back to problems</Link></p>
            </div>
        );
    }
    if (!problem) return null;

    const runSummary = summarizeRun(runResult);
    const runDone = runSummary && runSummary.status !== "RUNNING";

    const loginPrompt = (
        <div className="console-login">
            <Icon name="lock" size={16} />
            <span><Link to="/login" state={{ from: location }}>Log in</Link> or <Link to="/signup">create an account</Link> to run and submit code.</span>
        </div>
    );

    const actionBar = (
        <div className="action-bar" ref={actionBarRef}>
            <span className="action-hint" aria-hidden="true">
                <kbd>Ctrl</kbd> <kbd>Enter</kbd> run, add <kbd>Shift</kbd> to submit
            </span>
            <div className="action-buttons">
                <button type="button" className="btn btn-secondary" onClick={handleRun} disabled={!currentUser || Boolean(busy)} title="Run on the cases in the Testcase tab. Not saved as a submission.">
                    {busy === "run" ? <Spinner size={14} /> : <Icon name="play" size={14} />} Run code
                </button>
                <button type="button" className="btn btn-success" onClick={handleSubmit} disabled={!currentUser || Boolean(busy)} title="Judge against all test cases, including hidden ones, and save to your history.">
                    {busy === "submit" ? <Spinner size={14} /> : <Icon name="upload" size={14} />} Submit solution
                </button>
            </div>
        </div>
    );

    const testcasePanel = (
        <TestcasePanel
            cases={cases}
            active={activeCase}
            onSelect={setActiveCase}
            onChange={updateCase}
            onAdd={addCase}
            onRemove={removeCase}
            onRestore={restoreSamples}
            hasSamples={(problem.sampleTestCases?.length ?? 0) > 0}
        />
    );

    const consoleTabs = [
        { id: "testcase", label: "Testcase", icon: "list" },
        { id: "result", label: "Test Result", icon: "terminal", dot: runDone },
        { id: "submit", label: "Submission", icon: "upload", dot: submission && !isPending(submission.status) },
    ];

    const consolePanel = (
        <section className="console" aria-label="Console">
            <div className="console-tabs" role="tablist" aria-label="Console views">
                {consoleTabs.map((t) => (
                    <button
                        key={t.id}
                        type="button"
                        role="tab"
                        id={`console-tab-${t.id}`}
                        aria-controls={`console-panel-${t.id}`}
                        aria-selected={consoleTab === t.id}
                        className="console-tab"
                        onClick={() => setConsoleTab(t.id)}
                    >
                        <Icon name={t.icon} size={14} />
                        {t.label}
                        {t.dot && <span className="console-tab-dot" aria-hidden="true" />}
                    </button>
                ))}
            </div>
            <div className="console-body" role="tabpanel" id={`console-panel-${consoleTab}`} aria-labelledby={`console-tab-${consoleTab}`}>
                {!currentUser && loginPrompt}
                {consoleTab === "testcase" && testcasePanel}
                {consoleTab === "result" && <TestResult key={runResult?.runs?.[0]?.id ?? "none"} result={runResult} error={runError} />}
                {consoleTab === "submit" && <SubmissionResult submission={submission} error={submitError} />}
            </div>
        </section>
    );

    const statementPane = (
        <div className="pane pane-statement">
            <div className="pane-tabs" role="tablist" aria-label="Problem views">
                <button type="button" role="tab" aria-selected={leftTab === "description"} className="pane-tab" onClick={() => setLeftTab("description")}>
                    <Icon name="book" size={15} /> Description
                </button>
                <button type="button" role="tab" aria-selected={leftTab === "submissions"} className="pane-tab" onClick={() => setLeftTab("submissions")}>
                    <Icon name="history" size={15} /> My submissions
                </button>
                <Link to="/problems" className="pane-back"><Icon name="arrowLeft" size={15} /> All problems</Link>
            </div>
            <div className="pane-scroll">
                {leftTab === "description"
                    ? <ProblemStatement problem={problem} onUseSample={useSampleInput} />
                    : <ProblemSubmissions problemId={problem.id} refreshKey={historyKey} currentUser={currentUser} />}
            </div>
        </div>
    );

    const editor = (
        <EditorPanel
            language={language}
            onLanguageChange={handleLanguageChange}
            code={code}
            onCodeChange={handleCodeChange}
            onReset={handleReset}
            onRun={handleRun}
            onSubmit={handleSubmit}
            maximized={maximized}
            onToggleMaximize={isDesktop ? () => setMaximized((m) => !m) : undefined}
        />
    );

    if (isDesktop) {
        return (
            <div className={`workspace${maximized ? " is-maximized" : ""}`} ref={workspaceRef} style={{ "--split": `${split}%` }}>
                {!maximized && statementPane}
                {!maximized && (
                    <div
                        className="splitter"
                        role="separator"
                        aria-orientation="vertical"
                        aria-label="Resize problem and code panels"
                        title="Drag to resize. Arrow keys also work."
                        aria-valuenow={Math.round(split)}
                        aria-valuemin={28}
                        aria-valuemax={65}
                        tabIndex={0}
                        onPointerDown={startDrag}
                        onKeyDown={onSplitterKey}
                    />
                )}
                <div
                    className="pane pane-code"
                    ref={codePaneRef}
                    style={{ gridTemplateRows: `minmax(120px, ${editorSplit}fr) 8px minmax(96px, ${(1 - editorSplit).toFixed(3)}fr) auto` }}
                >
                    {editor}
                    <div
                        className="splitter-row"
                        role="separator"
                        aria-orientation="horizontal"
                        aria-label="Resize code editor and console"
                        aria-valuenow={Math.round(editorSplit * 100)}
                        aria-valuemin={Math.round(EDITOR_SPLIT_MIN * 100)}
                        aria-valuemax={Math.round(EDITOR_SPLIT_MAX * 100)}
                        tabIndex={0}
                        title="Drag to resize. Arrow keys also work; double-click to reset."
                        onPointerDown={startEditorDrag}
                        onKeyDown={onEditorSplitterKey}
                        onDoubleClick={resetEditorSplit}
                    />
                    {consolePanel}
                    {actionBar}
                </div>
            </div>
        );
    }

    return (
        <div className="workspace-mobile">
            <div className="mobile-switch segmented" role="tablist" aria-label="Workspace views">
                {[["problem", "Problem"], ["code", "Code"], ["result", "Result"]].map(([id, label]) => (
                    <button key={id} type="button" role="tab" aria-selected={mobileView === id} onClick={() => setMobileView(id)}>
                        {label}
                        {id === "result" && busy && <Spinner size={12} />}
                    </button>
                ))}
            </div>

            {mobileView === "problem" && statementPane}

            {mobileView === "code" && (
                <div className="pane pane-code-mobile">
                    {editor}
                    {!currentUser && loginPrompt}
                    <div className="mobile-testcases">{testcasePanel}</div>
                    {actionBar}
                </div>
            )}

            {mobileView === "result" && (
                <div className="pane pane-result-mobile">
                    <div className="segmented result-switch" role="tablist" aria-label="Result type">
                        <button type="button" role="tab" aria-selected={consoleTab !== "submit"} onClick={() => setConsoleTab("result")}>Test Result</button>
                        <button type="button" role="tab" aria-selected={consoleTab === "submit"} onClick={() => setConsoleTab("submit")}>Submission</button>
                    </div>
                    {consoleTab === "submit"
                        ? <SubmissionResult submission={submission} error={submitError} />
                        : <TestResult key={runResult?.runs?.[0]?.id ?? "none"} result={runResult} error={runError} />}
                    {actionBar}
                </div>
            )}
        </div>
    );
}
