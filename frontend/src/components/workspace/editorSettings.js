const KEY = "vcode:editor-settings";

export const DEFAULT_EDITOR_SETTINGS = {
    fontSize: 14,
    tabSize: 4,
    wordWrap: false,
    relativeLineNumbers: false,
    autocomplete: true,
};

export const loadEditorSettings = () => {
    try {
        return { ...DEFAULT_EDITOR_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    } catch {
        return { ...DEFAULT_EDITOR_SETTINGS };
    }
};

export const saveEditorSettings = (settings) => {
    try {
        localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
        /* storage unavailable */
    }
};
