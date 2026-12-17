import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/ui/PageHeader";
import ProblemTable from "../components/problems/ProblemTable";
import Pagination from "../components/ui/Pagination";
import Icon from "../components/ui/Icon";
import { LoadingState, ErrorState, EmptyState } from "../components/ui/StateMessage";
import { getProblems, getProblemMeta } from "../services/problemApi";
import { useAuth } from "../context/AuthContext";
import useAsync from "../hooks/useAsync";
import useDebouncedValue from "../hooks/useDebouncedValue";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./Problems.css";

const PAGE_SIZE = 20;
const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
const SORTS = [
    { value: "id", label: "Default order" },
    { value: "popular", label: "Most popular" },
    { value: "difficulty", label: "Difficulty: easy first" },
    { value: "difficulty:desc", label: "Difficulty: hard first" },
    { value: "title", label: "Title A–Z" },
    { value: "newest", label: "Newest first" },
];

export default function Problems() {
    useDocumentTitle("Problems");
    const { currentUser } = useAuth();
    const [params, setParams] = useSearchParams();

    const difficulty = params.get("difficulty") || "All";
    const topic = params.get("topic") || "";
    const tag = params.get("tag") || "";
    const status = params.get("status") || "";
    const sortParam = params.get("sort") || "id";
    const page = Math.max(1, Number(params.get("page")) || 1);

    const [searchInput, setSearchInput] = useState(params.get("search") || "");
    const search = useDebouncedValue(searchInput.trim(), 300);

    const update = (changes, resetPage = true) => {
        const next = new URLSearchParams(params);
        Object.entries(changes).forEach(([k, v]) => (v && v !== "All" ? next.set(k, v) : next.delete(k)));
        if (resetPage) next.delete("page");
        setParams(next, { replace: true });
    };

    useEffect(() => {
        if ((params.get("search") || "") !== search) update({ search });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const [sort, order] = sortParam.split(":");
    const query = useMemo(
        () => ({ search: params.get("search") || "", difficulty, topic, tag, status: currentUser ? status : "", sort, order: order || "asc", page, limit: PAGE_SIZE }),
        [params, difficulty, topic, tag, status, sort, order, page, currentUser]
    );

    const meta = useAsync(getProblemMeta, []);
    const list = useAsync(() => getProblems(query), [JSON.stringify(query)]);

    const problems = list.data?.problems ?? [];
    const pagination = list.data?.pagination;
    const hasFilters = Boolean(params.get("search") || difficulty !== "All" || topic || tag || status);

    const clearFilters = () => {
        setSearchInput("");
        setParams(new URLSearchParams(), { replace: true });
    };

    return (
        <div className="container page problems-page">
            <PageHeader
                title="Problems"
                description="Every problem reads from standard input and writes to standard output, so the same solution works in any of the four languages."
            />

            <section className="problem-filters" aria-label="Filter problems">
                <div className="filter-search">
                    <label htmlFor="problem-search" className="visually-hidden">Search problems</label>
                    <Icon name="search" size={16} className="filter-search-icon" />
                    <input
                        id="problem-search"
                        type="search"
                        className="input"
                        placeholder="Search by title, topic or tag"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </div>

                <div className="segmented filter-difficulty" role="group" aria-label="Difficulty">
                    {DIFFICULTIES.map((d) => (
                        <button key={d} type="button" aria-pressed={difficulty === d} onClick={() => update({ difficulty: d })}>
                            {d}
                            {d !== "All" && meta.data && <span className="filter-count">{meta.data.difficulties[d] ?? 0}</span>}
                        </button>
                    ))}
                </div>

                <div className="filter-selects">
                    <label className="field">
                        <span className="visually-hidden">Topic</span>
                        <select className="select" value={topic} onChange={(e) => update({ topic: e.target.value })}>
                            <option value="">All topics</option>
                            {meta.data?.topics.map((t) => <option key={t.name} value={t.name}>{t.name} ({t.count})</option>)}
                        </select>
                    </label>
                    <label className="field">
                        <span className="visually-hidden">Tag</span>
                        <select className="select" value={tag} onChange={(e) => update({ tag: e.target.value })}>
                            <option value="">All tags</option>
                            {meta.data?.tags.map((t) => <option key={t.name} value={t.name}>{t.name} ({t.count})</option>)}
                        </select>
                    </label>
                    {currentUser && (
                        <label className="field">
                            <span className="visually-hidden">Status</span>
                            <select className="select" value={status} onChange={(e) => update({ status: e.target.value })}>
                                <option value="">Any status</option>
                                <option value="todo">Not attempted</option>
                                <option value="attempted">Attempted, not solved</option>
                                <option value="solved">Solved</option>
                            </select>
                        </label>
                    )}
                    <label className="field">
                        <span className="visually-hidden">Sort</span>
                        <select className="select" value={sortParam} onChange={(e) => update({ sort: e.target.value === "id" ? "" : e.target.value })}>
                            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </label>
                </div>
            </section>

            <div className="problem-results-bar" aria-live="polite">
                <span>
                    {pagination ? `${pagination.total} ${pagination.total === 1 ? "problem" : "problems"}` : " "}
                    {hasFilters && pagination ? " match your filters" : ""}
                </span>
                {hasFilters && <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear filters</button>}
            </div>

            {list.loading && !list.data ? (
                <LoadingState label="Loading problems…" />
            ) : list.error ? (
                <ErrorState message={list.error} onRetry={list.reload} />
            ) : problems.length === 0 ? (
                <EmptyState
                    title={hasFilters ? "No problems match these filters" : "No problems yet"}
                    message={hasFilters ? "Try a different search term or remove a filter." : "An administrator can add problems from the admin dashboard."}
                    action={hasFilters && <button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>}
                />
            ) : (
                <div className={list.loading ? "is-refreshing" : ""}>
                    <ProblemTable problems={problems} showStatus={Boolean(currentUser)} />
                    <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={(p) => update({ page: String(p) }, false)} />
                </div>
            )}
        </div>
    );
}
