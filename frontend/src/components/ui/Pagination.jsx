import Icon from "./Icon";
import "./Pagination.css";

const pageWindow = (page, totalPages) => {
    const pages = new Set([1, totalPages, page - 1, page, page + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
    const out = [];
    sorted.forEach((p, i) => {
        if (i > 0 && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
        out.push(p);
    });
    return out;
};

export default function Pagination({ page, totalPages, onChange, label = "Pagination" }) {
    if (!totalPages || totalPages <= 1) return null;

    return (
        <nav className="pagination" aria-label={label}>
            <button type="button" className="pagination-btn" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
                <Icon name="chevronLeft" size={16} />
            </button>
            <ul className="pagination-pages">
                {pageWindow(page, totalPages).map((p) =>
                    typeof p === "string" ? (
                        <li key={p} className="pagination-gap" aria-hidden="true">…</li>
                    ) : (
                        <li key={p}>
                            <button
                                type="button"
                                className="pagination-btn"
                                aria-current={p === page ? "page" : undefined}
                                onClick={() => onChange(p)}
                            >
                                {p}
                            </button>
                        </li>
                    )
                )}
            </ul>
            <span className="pagination-compact" aria-hidden="true">{page} / {totalPages}</span>
            <button type="button" className="pagination-btn" onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
                <Icon name="chevronRight" size={16} />
            </button>
        </nav>
    );
}
