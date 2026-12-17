import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./Auth.css";

export default function NotFound() {
    useDocumentTitle("Page not found");
    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-head">
                    <p className="mono muted">404</p>
                    <h1>This page doesn't exist</h1>
                    <p>The link may be broken, or the page may have been removed.</p>
                </div>
                <div className="row">
                    <Link to="/problems" className="btn btn-primary">Browse problems</Link>
                    <Link to="/" className="btn btn-secondary">Go home</Link>
                </div>
            </div>
        </div>
    );
}
