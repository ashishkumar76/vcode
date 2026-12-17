import { getPlatformStats } from "../../services/statsApi";
import useAsync from "../../hooks/useAsync";
import { formatNumber } from "../../utils/format";
import "./StatsBand.css";

// Real numbers from the database; nothing here is hardcoded.
export default function StatsBand() {
    const { data: stats, loading, error } = useAsync(getPlatformStats, []);

    if (error) return null;

    const items = stats
        ? [
            { value: stats.totalProblems, label: "problems with test cases" },
            { value: stats.supportedLanguages, label: "languages supported" },
            { value: stats.totalSubmissions, label: "solutions judged" },
            { value: stats.totalUsers, label: "registered coders" },
        ]
        : Array.from({ length: 4 }, (_, i) => ({ value: null, label: "", key: i }));

    return (
        <section className="stats-band" aria-label="Platform statistics" aria-busy={loading}>
            <dl className="container stats-band-inner">
                {items.map((item, i) => (
                    <div className="stats-band-item" key={item.label || i}>
                        <dt>{item.label || <span className="skeleton skeleton-text" />}</dt>
                        <dd>{item.value == null ? <span className="skeleton skeleton-num" /> : formatNumber(item.value)}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
