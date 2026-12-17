import "./PageHeader.css";

export default function PageHeader({ title, description, actions, children }) {
    return (
        <header className="page-header">
            <div className="page-header-text">
                <h1>{title}</h1>
                {description && <p>{description}</p>}
                {children}
            </div>
            {actions && <div className="page-header-actions">{actions}</div>}
        </header>
    );
}
