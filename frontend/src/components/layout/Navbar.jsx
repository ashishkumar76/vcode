import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";
import Icon from "../ui/Icon";
import ThemeToggle from "../ui/ThemeToggle";
import "./Navbar.css";

const initials = (name = "") => name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

function UserMenu({ user, isAdmin, onLogout }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const location = useLocation();

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => setOpen(false), [location.pathname]);

    useEffect(() => {
        if (!open) return undefined;
        const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
        const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div className="user-menu" ref={ref}>
            <button
                type="button"
                className="user-menu-trigger"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={`Account menu for ${user.name}`}
                onClick={() => setOpen((o) => !o)}
            >
                <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
                <span className="user-menu-name">{user.name}</span>
            </button>
            {open && (
                <div className="user-menu-panel" role="menu">
                    <div className="user-menu-head">
                        <strong>{user.name}</strong>
                        <span>{user.email}</span>
                    </div>
                    <NavLink role="menuitem" to="/profile"><Icon name="user" size={16} /> Profile</NavLink>
                    <NavLink role="menuitem" to="/submissions"><Icon name="history" size={16} /> My submissions</NavLink>
                    {isAdmin && <NavLink role="menuitem" to="/admin"><Icon name="shield" size={16} /> Admin dashboard</NavLink>}
                    <button role="menuitem" type="button" onClick={onLogout}><Icon name="logout" size={16} /> Log out</button>
                </div>
            )}
        </div>
    );
}

export default function Navbar() {
    const { currentUser, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [logoutError, setLogoutError] = useState("");
    const toggleRef = useRef(null);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { setMenuOpen(false); setLogoutError(""); }, [location.pathname]);

    useEffect(() => {
        if (!menuOpen) return undefined;
        const onKey = (e) => {
            if (e.key === "Escape") {
                setMenuOpen(false);
                toggleRef.current?.focus();
            }
        };
        document.addEventListener("keydown", onKey);
        document.body.classList.add("nav-locked");
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.classList.remove("nav-locked");
        };
    }, [menuOpen]);

    const handleLogout = async () => {
        setLogoutError("");
        try {
            await logout();
            setMenuOpen(false);
            navigate("/login", { replace: true });
        } catch {
            setLogoutError("Logout failed. Check your connection and try again.");
        }
    };

    const close = () => setMenuOpen(false);
    const linkClass = ({ isActive }) => `nav-link${isActive ? " is-active" : ""}`;

    return (
        <header className="site-header">
            <nav className="navbar" aria-label="Main">
                <div className="navbar-inner">
                    <Logo onClick={close} />

                    <div id="primary-navigation" className={`nav-panel${menuOpen ? " is-open" : ""}`}>
                        <ul className="nav-links">
                            <li><NavLink to="/" end className={linkClass} onClick={close}>Home</NavLink></li>
                            <li><NavLink to="/problems" className={linkClass} onClick={close}>Problems</NavLink></li>
                            <li><NavLink to="/discuss" className={linkClass} onClick={close}>Discuss</NavLink></li>
                            {currentUser && <li><NavLink to="/profile" className={linkClass} onClick={close}>Profile</NavLink></li>}
                            {isAdmin && <li><NavLink to="/admin" className={linkClass} onClick={close}>Admin</NavLink></li>}
                        </ul>

                        <div className="nav-mobile-account">
                            {currentUser ? (
                                <>
                                    <div className="nav-mobile-user">
                                        <span className="avatar" aria-hidden="true">{initials(currentUser.name)}</span>
                                        <div>
                                            <strong>{currentUser.name}</strong>
                                            <span>{currentUser.email}</span>
                                        </div>
                                    </div>
                                    <NavLink to="/submissions" className={linkClass} onClick={close}>My submissions</NavLink>
                                    <button type="button" className="btn btn-secondary btn-block" onClick={handleLogout}>Log out</button>
                                </>
                            ) : (
                                <div className="nav-mobile-auth">
                                    <NavLink to="/login" className="btn btn-secondary" onClick={close}>Log in</NavLink>
                                    <NavLink to="/signup" className="btn btn-primary" onClick={close}>Sign up</NavLink>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="navbar-actions">
                        <ThemeToggle />
                        <div className="navbar-account">
                            {currentUser ? (
                                <UserMenu user={currentUser} isAdmin={isAdmin} onLogout={handleLogout} />
                            ) : (
                                <>
                                    <NavLink to="/login" className="btn btn-ghost">Log in</NavLink>
                                    <NavLink to="/signup" className="btn btn-primary">Sign up</NavLink>
                                </>
                            )}
                        </div>
                        <button
                            ref={toggleRef}
                            type="button"
                            className="icon-btn nav-toggle"
                            aria-label={menuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={menuOpen}
                            aria-controls="primary-navigation"
                            onClick={() => setMenuOpen((o) => !o)}
                        >
                            <Icon name={menuOpen ? "close" : "menu"} />
                        </button>
                    </div>
                </div>
                {logoutError && <p className="navbar-error" role="alert">{logoutError}</p>}
            </nav>
            {menuOpen && <div className="nav-backdrop" onClick={close} aria-hidden="true" />}
        </header>
    );
}
