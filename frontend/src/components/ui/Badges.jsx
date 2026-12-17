import { verdictMeta } from "../../utils/format";

export function DifficultyBadge({ difficulty }) {
    const key = String(difficulty || "").toLowerCase();
    const cls = ["easy", "medium", "hard"].includes(key) ? `badge-${key}` : "";
    return <span className={`badge ${cls}`}>{difficulty || "—"}</span>;
}

const TONE_CLASS = { success: "badge-success", danger: "badge-danger", warning: "badge-warning", info: "badge-info", neutral: "" };

export function VerdictBadge({ status, label }) {
    const meta = verdictMeta(status);
    return <span className={`badge badge-dot ${TONE_CLASS[meta.tone]}`}>{label || meta.label}</span>;
}
