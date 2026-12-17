// Bundle Monaco locally instead of loading it from a CDN at runtime.
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api";

// All standard editor features: autocomplete, Ctrl+/ comments, find/replace, folding,
// bracket matching, multi-cursor, line operations, snippets, context menu, hover, ...
import "monaco-editor/esm/vs/editor/editor.all.js";
// F1 command palette and Ctrl+G "go to line".
import "monaco-editor/esm/vs/editor/standalone/browser/quickAccess/standaloneCommandsQuickAccess.js";
import "monaco-editor/esm/vs/editor/standalone/browser/quickAccess/standaloneGotoLineQuickAccess.js";

import "monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution";
import "monaco-editor/esm/vs/basic-languages/java/java.contribution";
import "monaco-editor/esm/vs/basic-languages/python/python.contribution";
import "monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution";
import EditorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import { registerCompletions } from "./completions";

self.MonacoEnvironment = {
    getWorker() {
        return new EditorWorker();
    },
};

monaco.editor.defineTheme("vcode-light", {
    base: "vs",
    inherit: true,
    rules: [
        { token: "keyword", foreground: "2f4bd8" },
        { token: "number", foreground: "a86400" },
        { token: "string", foreground: "12805c" },
        { token: "comment", foreground: "8a92a6", fontStyle: "italic" },
    ],
    colors: {
        "editor.background": "#ffffff",
        "editorLineNumber.foreground": "#b3bac9",
        "editorLineNumber.activeForeground": "#5b6478",
        "editor.lineHighlightBackground": "#f3f5f9",
        "editorIndentGuide.background1": "#eceff4",
        "editorBracketHighlight.foreground1": "#2f4bd8",
        "editorBracketHighlight.foreground2": "#a86400",
        "editorBracketHighlight.foreground3": "#12805c",
    },
});

monaco.editor.defineTheme("vcode-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
        { token: "keyword", foreground: "8ea2ff" },
        { token: "number", foreground: "f0b251" },
        { token: "string", foreground: "6fd4a8" },
        { token: "comment", foreground: "6b7591", fontStyle: "italic" },
    ],
    colors: {
        "editor.background": "#121829",
        "editorLineNumber.foreground": "#4b5675",
        "editorLineNumber.activeForeground": "#a3abc0",
        "editor.lineHighlightBackground": "#182038",
        "editorIndentGuide.background1": "#1f2740",
        "editorBracketHighlight.foreground1": "#8ea2ff",
        "editorBracketHighlight.foreground2": "#f0b251",
        "editorBracketHighlight.foreground3": "#6fd4a8",
    },
});

registerCompletions(monaco);

// Monaco measures character widths when it is created. If the web font finishes loading
// later, the cursor and selections drift from the text, so measure again once it is ready.
export const remeasureWhenFontsReady = () => {
    if (!document.fonts) return;
    Promise.all([
        document.fonts.load('14px "IBM Plex Mono"'),
        document.fonts.load('600 14px "IBM Plex Mono"'),
    ])
        .then(() => monaco.editor.remeasureFonts())
        .catch(() => {});
};

loader.config({ monaco });

export default monaco;
