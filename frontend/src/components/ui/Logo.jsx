import { Link } from "react-router-dom";
import "./Logo.css";

// The mark is a "V" drawn as a check stroke: the moment a solution is accepted.
export function LogoMark({ size = 28 }) {
    return (
        <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" className="logo-mark-bg" />
            <path d="M8.5 10.5 15 22.5l8.5-15" className="logo-mark-stroke" />
        </svg>
    );
}

export default function Logo({ onClick }) {
    return (
        <Link to="/" className="logo" onClick={onClick} aria-label="VCode home">
            <LogoMark />
            <span className="logo-word">VCode</span>
        </Link>
    );
}
