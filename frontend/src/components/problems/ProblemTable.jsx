import { Link } from "react-router-dom";
import { DifficultyBadge } from "../ui/Badges";
import Icon from "../ui/Icon";
import { formatPercent, formatNumber } from "../../utils/format";
import "./ProblemTable.css";

function StatusMark({ status }) {
    if (status === "solved") return <span className="status-mark is-solved" title="Solved"><Icon name="check" size={14} strokeWidth={2.4} /><span className="visually-hidden">Solved</span></span>;
    if (status === "attempted") return <span className="status-mark is-attempted" title="Attempted"><span className="visually-hidden">Attempted</span></span>;
    return <span className="status-mark" aria-hidden="true" />;
}

export default function ProblemTable({ problems, showStatus }) {
    return (
        <div className="problem-table-wrap">
            <table className="problem-table">
                <thead>
                    <tr>
                        {showStatus && <th scope="col" className="col-status"><span className="visually-hidden">Status</span></th>}
                        <th scope="col">Title</th>
                        <th scope="col" className="col-topic">Topic</th>
                        <th scope="col" className="col-tags">Tags</th>
                        <th scope="col">Difficulty</th>
                        <th scope="col" className="col-num">Acceptance</th>
                    </tr>
                </thead>
                <tbody>
                    {problems.map((p) => (
                        <tr key={p.id}>
                            {showStatus && <td className="col-status"><StatusMark status={p.userStatus} /></td>}
                            <td className="col-title">
                                <Link to={`/problems/${p.slug}`}>
                                    <span className="problem-id">{p.id}.</span> {p.title}
                                </Link>
                            </td>
                            <td className="col-topic" data-label="Topic">{p.topic}</td>
                            <td className="col-tags">
                                <span className="tag-list">
                                    {p.tags.slice(0, 3).map((t) => <span className="tag" key={t}>{t}</span>)}
                                    {p.tags.length > 3 && <span className="tag">+{p.tags.length - 3}</span>}
                                </span>
                            </td>
                            <td className="col-difficulty"><DifficultyBadge difficulty={p.difficulty} /></td>
                            <td className="col-num" data-label="Acceptance">
                                <span title={`${formatNumber(p.totalSubmissions)} submissions`}>{formatPercent(p.acceptanceRate)}</span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
