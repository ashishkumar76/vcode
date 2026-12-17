import "./BarList.css";

// Horizontal bar chart for a handful of labelled counts.
export default function BarList({ items, total, emptyText = "No data yet." }) {
    const max = Math.max(1, ...items.map((i) => i.value));
    const sum = total ?? items.reduce((s, i) => s + i.value, 0);

    if (!items.length || sum === 0) return <p className="muted bar-empty">{emptyText}</p>;

    return (
        <ul className="bar-list">
            {items.map((item) => (
                <li key={item.label}>
                    <div className="bar-label">
                        <span>{item.label}</span>
                        <span className="bar-value">
                            {item.value}
                            <small>{sum ? ` ${Math.round((item.value / sum) * 100)}%` : ""}</small>
                        </span>
                    </div>
                    <div className="bar-track" aria-hidden="true">
                        <span className={`bar-fill tone-${item.tone || "accent"}`} style={{ width: `${(item.value / max) * 100}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
