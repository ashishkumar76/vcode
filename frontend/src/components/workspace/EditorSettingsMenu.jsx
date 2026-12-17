import { useEffect, useRef, useState } from "react";
import Icon from "../ui/Icon";
import { DEFAULT_EDITOR_SETTINGS } from "./editorSettings";

const FONT_SIZES = [12, 13, 14, 15, 16, 18, 20, 22];

function Toggle({ id, label, hint, checked, onChange }) {
    return (
        <div className="es-row">
            <label htmlFor={id}>
                <span>{label}</span>
                {hint && <small>{hint}</small>}
            </label>
            <button id={id} type="button" role="switch" aria-checked={checked} className="es-switch" onClick={() => onChange(!checked)}>
                <span />
            </button>
        </div>
    );
}

export default function EditorSettingsMenu({ settings, onChange }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
        const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const set = (key, value) => onChange({ ...settings, [key]: value });

    return (
        <div className="es" ref={ref}>
            <button
                type="button"
                className="editor-icon-btn"
                aria-label="Editor settings"
                title="Editor settings"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
            >
                <Icon name="settings" size={16} />
            </button>
            {open && (
                <div className="es-panel" role="dialog" aria-label="Editor settings">
                    <div className="es-row">
                        <label htmlFor="es-font">Font size</label>
                        <select id="es-font" className="select" value={settings.fontSize} onChange={(e) => set("fontSize", Number(e.target.value))}>
                            {FONT_SIZES.map((s) => <option key={s} value={s}>{s}px</option>)}
                        </select>
                    </div>
                    <div className="es-row">
                        <label htmlFor="es-tab">Tab size</label>
                        <select id="es-tab" className="select" value={settings.tabSize} onChange={(e) => set("tabSize", Number(e.target.value))}>
                            <option value={2}>2 spaces</option>
                            <option value={4}>4 spaces</option>
                        </select>
                    </div>
                    <Toggle id="es-auto" label="Autocomplete" hint="Suggestions while you type" checked={settings.autocomplete} onChange={(v) => set("autocomplete", v)} />
                    <Toggle id="es-wrap" label="Word wrap" checked={settings.wordWrap} onChange={(v) => set("wordWrap", v)} />
                    <Toggle id="es-rel" label="Relative line numbers" checked={settings.relativeLineNumbers} onChange={(v) => set("relativeLineNumbers", v)} />
                    <div className="es-foot">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange({ ...DEFAULT_EDITOR_SETTINGS })}>Restore defaults</button>
                    </div>
                    <div className="es-keys">
                        <strong>Shortcuts</strong>
                        <dl>
                            <dt><kbd>Ctrl</kbd> <kbd>Enter</kbd></dt><dd>Run code</dd>
                            <dt><kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>Enter</kbd></dt><dd>Submit</dd>
                            <dt><kbd>Ctrl</kbd> <kbd>/</kbd></dt><dd>Toggle comment</dd>
                            <dt><kbd>Ctrl</kbd> <kbd>F</kbd> / <kbd>H</kbd></dt><dd>Find / replace</dd>
                            <dt><kbd>Ctrl</kbd> <kbd>Space</kbd></dt><dd>Show suggestions</dd>
                            <dt><kbd>Alt</kbd> <kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Move line</dd>
                            <dt><kbd>Ctrl</kbd> <kbd>D</kbd></dt><dd>Select next match</dd>
                            <dt><kbd>F1</kbd></dt><dd>All commands</dd>
                        </dl>
                    </div>
                </div>
            )}
        </div>
    );
}
