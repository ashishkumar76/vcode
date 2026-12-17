import Spinner from "./Spinner";
import Icon from "./Icon";
import "./StateMessage.css";

export function LoadingState({ label = "Loading…", compact = false }) {
    return (
        <div className={`state ${compact ? "state-compact" : ""}`} aria-live="polite">
            <Spinner size={22} label={label} />
        </div>
    );
}

export function ErrorState({ title = "Couldn't load this", message, onRetry, compact = false }) {
    return (
        <div className={`state state-error ${compact ? "state-compact" : ""}`} role="alert">
            <h3 className="state-title">{title}</h3>
            {message && <p className="state-text">{message}</p>}
            {onRetry && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
                    <Icon name="reset" size={14} /> Try again
                </button>
            )}
        </div>
    );
}

export function EmptyState({ icon = "search", title, message, action, compact = false }) {
    return (
        <div className={`state ${compact ? "state-compact" : ""}`}>
            <span className="state-icon"><Icon name={icon} size={22} /></span>
            <h3 className="state-title">{title}</h3>
            {message && <p className="state-text">{message}</p>}
            {action}
        </div>
    );
}
