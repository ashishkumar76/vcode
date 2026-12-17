import { Link } from "react-router-dom";
import { getProblems } from "../../services/problemApi";
import useAsync from "../../hooks/useAsync";
import { DifficultyBadge } from "../ui/Badges";
import { LoadingState, ErrorState, EmptyState } from "../ui/StateMessage";
import { formatPercent } from "../../utils/format";
import "./PopularProblems.css";

export default function PopularProblems() {
    const { data, loading, error, reload } = useAsync(() => getProblems({ sort: "popular", limit: 6 }), []);
    const problems = data?.problems ?? [];

    return (
        <section className="popular" id="popular-problems">
            <div className="container">
                <div className="row-between popular-head">
                    <div className="section-head">
                        <h2>Popular problems</h2>
                        <p>The problems people are working on most right now.</p>
                    </div>
                    <Link to="/problems" className="btn btn-secondary">View all problems</Link>
                </div>

                {loading ? (
                    <LoadingState compact label="Loading problems…" />
                ) : error ? (
                    <ErrorState compact message={error} onRetry={reload} />
                ) : problems.length === 0 ? (
                    <EmptyState compact icon="list" title="No problems yet" message="An administrator can add problems from the admin dashboard." />
                ) : (
                    <ol className="popular-list">
                        {problems.map((p) => (
                            <li key={p.id}>
                                <Link to={`/problems/${p.slug}`} className="popular-item">
                                    <span className="popular-title">{p.title}</span>
                                    <span className="popular-topic">{p.topic}</span>
                                    <span className="popular-meta">
                                        <DifficultyBadge difficulty={p.difficulty} />
                                        <span className="popular-rate" title="Acceptance rate">{formatPercent(p.acceptanceRate)}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </section>
    );
}
