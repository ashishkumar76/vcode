import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PasswordInput from "../components/ui/PasswordInput";
import { getErrorMessage } from "../utils/errors";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./Auth.css";

export default function Login() {
    useDocumentTitle("Log in");
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const justSignedUp = Boolean(location.state?.signedUp);
    const from = location.state?.from?.pathname ? `${location.state.from.pathname}${location.state.from.search || ""}` : "/problems";

    const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!form.email.trim() || !form.password) {
            setError("Enter your email and password.");
            return;
        }
        setSubmitting(true);
        setError("");
        try {
            await login({ email: form.email.trim(), password: form.password });
            navigate(from, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err, "Login failed. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-head">
                    <h1>Log in to VCode</h1>
                    <p>Pick up where you left off with your submissions and progress.</p>
                </div>

                {justSignedUp && <div className="alert alert-success" role="status">Account created. Log in to continue.</div>}
                {error && <div className="alert alert-error" role="alert">{error}</div>}

                <form className="auth-form" onSubmit={onSubmit} noValidate>
                    <div className="field">
                        <label className="field-label" htmlFor="login-email">Email</label>
                        <input id="login-email" name="email" type="email" className="input" autoComplete="email" value={form.email} onChange={onChange} required />
                    </div>
                    <div className="field">
                        <label className="field-label" htmlFor="login-password">Password</label>
                        <PasswordInput id="login-password" name="password" autoComplete="current-password" value={form.password} onChange={onChange} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
                        {submitting ? "Logging in…" : "Log in"}
                    </button>
                </form>

                <p className="auth-foot">New to VCode? <Link to="/signup" state={location.state}>Create an account</Link></p>
            </div>
        </div>
    );
}
