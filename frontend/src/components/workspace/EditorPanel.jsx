import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import monaco, { remeasureWhenFontsReady } from "./monacoSetup";
import { useTheme } from "../../context/ThemeContext";
import { LANGUAGES, languageLabel } from "../../utils/format";
import { loadEditorSettings, saveEditorSettings } from "./editorSettings";
import EditorSettingsMenu from "./EditorSettingsMenu";
import ConfirmDialog from "../ui/ConfirmDialog";
import Icon from "../ui/Icon";
import Spinner from "../ui/Spinner";

export default function EditorPanel({
    language,
    onLanguageChange,
    code,
    onCodeChange,
    onReset,
    onRun,
    onSubmit,
    maximized = false,
    onToggleMaximize,
}) {
    const { theme } = useTheme();
    const actions = useRef({ onRun, onSubmit });
    const editorRef = useRef(null);
    const [settings, setSettings] = useState(loadEditorSettings);
    const [cursor, setCursor] = useState({ line: 1, column: 1 });
    const [confirmReset, setConfirmReset] = useState(false);

    useEffect(() => {
        actions.current = { onRun, onSubmit };
    }, [onRun, onSubmit]);

    // Tab size lives on the text model, not the editor options.
    useEffect(() => {
        editorRef.current?.getModel()?.updateOptions({ tabSize: settings.tabSize, indentSize: settings.tabSize, insertSpaces: true });
    }, [settings.tabSize, language]);

    const changeSettings = (next) => {
        setSettings(next);
        saveEditorSettings(next);
    };

    const handleMount = (editor) => {
        editorRef.current = editor;
        editor.getModel()?.updateOptions({ tabSize: settings.tabSize, indentSize: settings.tabSize, insertSpaces: true });
        // Ctrl/Cmd+Enter runs; Ctrl/Cmd+Shift+Enter submits.
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => actions.current.onRun());
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => actions.current.onSubmit());
        editor.onDidChangeCursorPosition((e) => setCursor({ line: e.position.lineNumber, column: e.position.column }));
        remeasureWhenFontsReady();
    };

    const monacoLanguage = LANGUAGES.find((l) => l.value === language)?.monaco || "plaintext";
    const auto = settings.autocomplete;

    return (
        <section className="editor-panel" aria-label="Code editor">
            <div className="editor-toolbar">
                <label className="editor-lang">
                    <span className="visually-hidden">Language</span>
                    <select className="select" value={language} onChange={(e) => onLanguageChange(e.target.value)}>
                        {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                    </select>
                </label>
                <div className="editor-tools">
                    <button type="button" className="editor-icon-btn" onClick={() => setConfirmReset(true)} aria-label="Reset to starter code" title="Reset to starter code">
                        <Icon name="reset" size={16} />
                    </button>
                    <EditorSettingsMenu settings={settings} onChange={changeSettings} />
                    {onToggleMaximize && (
                        <button
                            type="button"
                            className="editor-icon-btn"
                            onClick={onToggleMaximize}
                            aria-pressed={maximized}
                            aria-label={maximized ? "Restore layout" : "Maximize editor"}
                            title={maximized ? "Restore layout" : "Maximize editor"}
                        >
                            <Icon name={maximized ? "minimize" : "maximize"} size={16} />
                        </button>
                    )}
                </div>
            </div>
            <div className="editor-host">
                <Editor
                    height="100%"
                    language={monacoLanguage}
                    theme={theme === "dark" ? "vcode-dark" : "vcode-light"}
                    value={code}
                    onChange={(v) => onCodeChange(v ?? "")}
                    onMount={handleMount}
                    loading={<Spinner label="Loading editor…" />}
                    options={{
                        fontSize: settings.fontSize,
                        lineHeight: Math.round(settings.fontSize * 1.6),
                        fontFamily: "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace",
                        fontLigatures: false,
                        lineNumbers: settings.relativeLineNumbers ? "relative" : "on",
                        wordWrap: settings.wordWrap ? "on" : "off",
                        minimap: { enabled: false },
                        automaticLayout: true,
                        scrollBeyondLastLine: false,
                        padding: { top: 12, bottom: 12 },
                        renderLineHighlight: "line",
                        smoothScrolling: true,
                        cursorBlinking: "smooth",
                        // Brackets, indentation and structure, as in a desktop IDE.
                        autoClosingBrackets: "always",
                        autoClosingQuotes: "always",
                        autoIndent: "full",
                        matchBrackets: "always",
                        bracketPairColorization: { enabled: true },
                        guides: { bracketPairs: "active", indentation: true },
                        folding: true,
                        showFoldingControls: "mouseover",
                        // Autocomplete.
                        quickSuggestions: auto ? { other: true, comments: false, strings: false } : false,
                        suggestOnTriggerCharacters: auto,
                        wordBasedSuggestions: "off",
                        snippetSuggestions: auto ? "inline" : "none",
                        tabCompletion: auto ? "on" : "off",
                        acceptSuggestionOnEnter: "on",
                        parameterHints: { enabled: auto },
                        // Keep the suggestion and hover popups visible outside the editor box.
                        fixedOverflowWidgets: true,
                        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
                        stickyScroll: { enabled: false },
                        contextmenu: true,
                        ariaLabel: "Solution code editor",
                        // Use Monaco's classic hidden-textarea input instead of the experimental
                        // native EditContext API, which can swallow Backspace/Delete on some
                        // Windows setups (IMEs, text services, browser extensions).
                        editContext: false,
                    }}
                />
            </div>
            <div className="editor-status" aria-live="off">
                <span><Icon name="check" size={12} /> Draft saved</span>
                <span className="editor-status-right">
                    <span>Ln {cursor.line}, Col {cursor.column}</span>
                    <span>Spaces: {settings.tabSize}</span>
                    <span>{languageLabel(language)}</span>
                </span>
            </div>

            <ConfirmDialog
                open={confirmReset}
                title="Reset to the starter code?"
                message={`Your current ${languageLabel(language)} code for this problem will be replaced with the starter template. This cannot be undone.`}
                confirmLabel="Reset code"
                onCancel={() => setConfirmReset(false)}
                onConfirm={() => { setConfirmReset(false); onReset(); }}
            />
        </section>
    );
}
