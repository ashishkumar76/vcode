export const LANGUAGES = [
    { value: "cpp", label: "C++", monaco: "cpp" },
    { value: "java", label: "Java", monaco: "java" },
    { value: "python", label: "Python", monaco: "python" },
    { value: "javascript", label: "JavaScript", monaco: "javascript" },
];

export const languageLabel = (value) => LANGUAGES.find((l) => l.value === value)?.label || value;

export const VERDICTS = {
    ACCEPTED: { label: "Accepted", tone: "success" },
    WRONG_ANSWER: { label: "Wrong Answer", tone: "danger" },
    TIME_LIMIT_EXCEEDED: { label: "Time Limit Exceeded", tone: "warning" },
    MEMORY_LIMIT_EXCEEDED: { label: "Memory Limit Exceeded", tone: "warning" },
    COMPILATION_ERROR: { label: "Compilation Error", tone: "danger" },
    RUNTIME_ERROR: { label: "Runtime Error", tone: "danger" },
    INTERNAL_ERROR: { label: "Internal Error", tone: "neutral" },
    RUNNING: { label: "Judging", tone: "info" },
    SUBMITTED: { label: "Queued", tone: "info" },
};

export const verdictMeta = (status) => VERDICTS[status] || { label: status ? status.replaceAll("_", " ") : "Unknown", tone: "neutral" };

export const isPending = (status) => status === "RUNNING" || status === "SUBMITTED";

export const formatDate = (value, options = { dateStyle: "medium" }) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, options);
};

export const formatDateTime = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

const UNITS = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
];

export const timeAgo = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const seconds = Math.round((date.getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
    }
    return "just now";
};

export const formatRuntime = (ms) => (ms == null ? "—" : `${ms} ms`);

export const formatMemory = (kb) => {
    if (kb == null) return "—";
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
};

export const formatNumber = (n) => (n == null ? "—" : new Intl.NumberFormat().format(n));

export const formatPercent = (n) => (n == null ? "—" : `${n}%`);

export const splitLines = (text) => (text ? String(text).split("\n").map((l) => l.trim()).filter(Boolean) : []);
