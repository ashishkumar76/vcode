import { NavLink, Outlet } from "react-router-dom";
import Icon from "../ui/Icon";
import "./AdminLayout.css";

const LINKS = [
    { to: "/admin", end: true, icon: "chart", label: "Overview" },
    { to: "/admin/problems", icon: "list", label: "Problems" },
    { to: "/admin/users", icon: "users", label: "Users" },
];

export default function AdminLayout() {
    return (
        <div className="admin-shell container">
            <aside className="admin-nav" aria-label="Admin sections">
                <p className="admin-nav-title">Administration</p>
                <nav>
                    {LINKS.map((l) => (
                        <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `admin-nav-link${isActive ? " is-active" : ""}`}>
                            <Icon name={l.icon} size={16} /> {l.label}
                        </NavLink>
                    ))}
                </nav>
            </aside>
            <div className="admin-content">
                <Outlet />
            </div>
        </div>
    );
}
