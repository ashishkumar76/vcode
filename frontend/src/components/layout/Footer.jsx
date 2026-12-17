import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import "./Footer.css";

export default function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="site-footer">
            <div className="container footer-inner">
                <div className="footer-brand">
                    <Logo />
                    <p>Practice interview problems in C++, Java, Python and JavaScript, judged against real test cases.</p>
                </div>
                <nav className="footer-links" aria-label="Footer">
                    <div>
                        <h2>Practice</h2>
                        <Link to="/problems">Problem set</Link>
                        <Link to="/problems?difficulty=Easy">Easy problems</Link>
                        <Link to="/discuss">Discussions</Link>
                    </div>
                    <div>
                        <h2>Account</h2>
                        <Link to="/profile">Profile</Link>
                        <Link to="/submissions">Submissions</Link>
                        <Link to="/signup">Create account</Link>
                    </div>
                </nav>
            </div>
            <div className="container footer-base">
                <span>© {year} VCode</span>
                <span>Code runs in isolated Judge0 sandboxes.</span>
            </div>
        </footer>
    );
}
