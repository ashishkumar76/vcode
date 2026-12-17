import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signupUser } from "../services/authApi";
import PasswordInput from "../components/ui/PasswordInput";
import { getErrorMessage } from "../utils/errors";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./Auth.css";

const validate = ({ name, email, password, confirm }) => {
    const errors = {};
    if (name.trim().length < 2) errors.name = "Name must contain at least 2 characters.";
    if (name.trim().length > 50) errors.name = "Name must contain at most 50 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Enter a valid email address.";
    if (password.length < 8) errors.password = "Use at least 8 characters.";
    else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) errors.password = "Include at least one letter and one number.";
    else if (password.length > 72) errors.password = "Use at most 72 characters.";
    if (confirm !== password) errors.confirm = "Passwords do not match.";
    return errors;
};

export default function Signup() {
    useDocumentTitle("Create account");
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
    const [touched, setTouched] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const errors = validate(form);
    const show = (field) => (touched[field] || touched.all) && errors[field];

    const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

    const onSubmit = async (e) => {
        e.preventDefault();
        setTouched({ all: true });
        if (Object.keys(errors).length) return;

        setSubmitting(true);
        setError("");
        try {
            await signupUser({ name: form.name.trim(), email: form.email.trim(), password: form.password });
            navigate("/login", { replace: true, state: { ...location.state, signedUp: true, email: form.email.trim() } });
        } catch (err) {
            setError(getErrorMessage(err, "Signup failed. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    const field = (name, label, input, hint) => (
        <div className="field">
            <label className="field-label" htmlFor={`signup-${name}`}>{label}</label>
            {input}
            {show(name) ? <span className="field-error" id={`signup-${name}-error`}>{errors[name]}</span> : hint && <span className="field-hint">{hint}</span>}
        </div>
    );

    const common = (name) => ({
        id: `signup-${name}`,
        name,
        value: form[name],
        onChange,
        onBlur,
        "aria-invalid": Boolean(show(name)),
        "aria-describedby": show(name) ? `signup-${name}-error` : undefined,
    });

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-head">
                    <h1>Create your account</h1>
                    <p>Save your submissions, track solved problems and join discussions.</p>
                </div>

                {error && <div className="alert alert-error" role="alert">{error}</div>}

                <form className="auth-form" onSubmit={onSubmit} noValidate>
                    {field("name", "Name", <input className="input" autoComplete="name" {...common("name")} />)}
                    {field("email", "Email", <input className="input" type="email" autoComplete="email" {...common("email")} />)}
                    {field("password", "Password", <PasswordInput autoComplete="new-password" {...common("password")} />, "At least 8 characters with a letter and a number.")}
                    {field("confirm", "Confirm password", <PasswordInput autoComplete="new-password" {...common("confirm")} />)}
                    <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
                        {submitting ? "Creating account…" : "Create account"}
                    </button>
                </form>

                <p className="auth-foot">Already have an account? <Link to="/login" state={location.state}>Log in</Link></p>
            </div>
        </div>
    );
}
