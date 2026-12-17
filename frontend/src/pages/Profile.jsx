import { Link } from "react-router-dom";
import { getMyProfile } from "../services/profileApi";
import useAsync from "../hooks/useAsync";
import useDocumentTitle from "../hooks/useDocumentTitle";
import ActivityCalendar from "../components/profile/ActivityCalendar";
import { DifficultyBadge, VerdictBadge } from "../components/ui/Badges";
import { LoadingState, ErrorState, EmptyState } from "../components/ui/StateMessage";
import Icon from "../components/ui/Icon";
import { formatDate, formatPercent, languageLabel, timeAgo, formatRuntime, formatDateTime } from "../utils/format";
import "./Profile.css";

function DifficultyRow({ label, solved, total, tone }) {
    const pct = total ? Math.round((solved / total) * 100) : 0;
    return (
        <div className="diff-row">
            <div className="row-between">
                <span className={`diff-label text-${tone}`}>{label}</span>
                <span className="diff-count"><b>{solved}</b> / {total}</span>
            </div>
            <div className="diff-bar" role="progressbar" aria-label={`${label} solved`} aria-valuenow={solved} aria-valuemin={0} aria-valuemax={total}>
                <span className={`bg-${tone}`} style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

export default function Profile() {
    useDocumentTitle("Profile");
    const { data: profile, loading, error, reload } = useAsync(getMyProfile, []);

    if (loading && !profile) return <LoadingState label="Loading your profile…" />;
    if (error) return <div className="container page"><ErrorState message={error} onRetry={reload} /></div>;

    const { user, stats, activity, solvedProblems, recentSubmissions } = profile;
    const totalProblems = stats.totalByDifficulty.easy + stats.totalByDifficulty.medium + stats.totalByDifficulty.hard;

    return (
        <div className="container page profile-page">
            <section className="profile-head">
                <span className="profile-avatar" aria-hidden="true">{user.name.split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase()}</span>
                <div className="profile-id">
                    <h1>{user.name}</h1>
                    <p className="muted">{user.email}</p>
                    <div className="row profile-badges">
                        <span className={`badge ${user.role === "ADMIN" ? "badge-info" : ""}`}>{user.role === "ADMIN" ? "Administrator" : "Member"}</span>
                        <span className="muted profile-joined">Joined {formatDate(user.createdAt)}</span>
                    </div>
                </div>
            </section>

            <dl className="profile-stats">
                <div><dt>Problems solved</dt><dd>{stats.solvedProblems}<small> / {totalProblems}</small></dd></div>
                <div><dt>Acceptance rate</dt><dd>{formatPercent(stats.acceptanceRate)}</dd></div>
                <div><dt>Submissions</dt><dd>{stats.totalSubmissions}</dd></div>
                <div><dt>Accepted</dt><dd>{stats.acceptedSubmissions}</dd></div>
                <div><dt>Current streak</dt><dd>{stats.streak.current}<small> {stats.streak.current === 1 ? "day" : "days"}</small></dd></div>
                <div><dt>Longest streak</dt><dd>{stats.streak.longest}<small> {stats.streak.longest === 1 ? "day" : "days"}</small></dd></div>
            </dl>

            <div className="profile-grid">
                <section className="panel panel-pad profile-difficulty">
                    <h2 className="panel-title">Solved by difficulty</h2>
                    <DifficultyRow label="Easy" solved={stats.solvedByDifficulty.easy} total={stats.totalByDifficulty.easy} tone="success" />
                    <DifficultyRow label="Medium" solved={stats.solvedByDifficulty.medium} total={stats.totalByDifficulty.medium} tone="warning" />
                    <DifficultyRow label="Hard" solved={stats.solvedByDifficulty.hard} total={stats.totalByDifficulty.hard} tone="danger" />
                    {stats.languages.length > 0 && (
                        <div className="profile-langs">
                            <h3>Languages used</h3>
                            <ul>
                                {stats.languages.map((l) => <li key={l.language}><span>{languageLabel(l.language)}</span><span className="muted">{l.count}</span></li>)}
                            </ul>
                        </div>
                    )}
                </section>

                <section className="panel panel-pad profile-activity">
                    <div className="row-between">
                        <h2 className="panel-title">Activity</h2>
                        <span className="muted" style={{ fontSize: "var(--text-sm)" }}>{stats.activeDays} active {stats.activeDays === 1 ? "day" : "days"}</span>
                    </div>
                    <ActivityCalendar activity={activity} />
                </section>
            </div>

            <div className="profile-grid profile-grid-even">
                <section className="panel">
                    <div className="panel-header">
                        <h2 className="panel-title">Recent submissions</h2>
                        <Link to="/submissions" className="btn btn-ghost btn-sm">View all</Link>
                    </div>
                    {recentSubmissions.length === 0 ? (
                        <EmptyState compact icon="history" title="No submissions yet" message="Your judged submissions will appear here." action={<Link to="/problems" className="btn btn-primary btn-sm">Find a problem</Link>} />
                    ) : (
                        <ul className="profile-list">
                            {recentSubmissions.map((s) => (
                                <li key={s.id}>
                                    <Link to={`/submissions/${s.id}`} className="profile-list-item">
                                        <span className="profile-list-main">
                                            <span className="profile-list-title">{s.problem.title}</span>
                                            <span className="muted" title={formatDateTime(s.createdAt)}>{languageLabel(s.language)}, {timeAgo(s.createdAt)}</span>
                                        </span>
                                        <span className="profile-list-side">
                                            <VerdictBadge status={s.status} />
                                            <span className="muted">{formatRuntime(s.runtimeMs)}</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="panel">
                    <div className="panel-header">
                        <h2 className="panel-title">Solved problems</h2>
                        <span className="badge">{solvedProblems.length}</span>
                    </div>
                    {solvedProblems.length === 0 ? (
                        <EmptyState compact icon="check" title="Nothing solved yet" message="Get an Accepted verdict and the problem is listed here." />
                    ) : (
                        <ul className="profile-list">
                            {solvedProblems.map((p) => (
                                <li key={p.id}>
                                    <Link to={`/problems/${p.slug}`} className="profile-list-item">
                                        <span className="profile-list-main">
                                            <span className="profile-list-title"><Icon name="check" size={14} className="text-success" /> {p.title}</span>
                                            <span className="muted">{p.topic}</span>
                                        </span>
                                        <DifficultyBadge difficulty={p.difficulty} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}
