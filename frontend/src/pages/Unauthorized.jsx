import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./Auth.css";

export default function Unauthorized() {
    useDocumentTitle("Access denied");
    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-head">
                    <p className="mono muted">403</p>
                    <h1>You don't have access to this page</h1>
                    <p>This area is only available to administrators. If you think this is a mistake, contact a VCode administrator.</p>
                </div>
                <div className="row">
                    <Link to="/problems" className="btn btn-primary">Browse problems</Link>
                    <Link to="/" className="btn btn-secondary">Go home</Link>
                </div>
            </div>
        </div>
    );
}
