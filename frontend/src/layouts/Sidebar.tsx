import { CalendarDays, LogIn, LogOut, Zap } from "lucide-react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../features/auth/useAuth";

export default function Sidebar() {
    const { isAuthenticated, logout } = useAuth();

    return (
        <nav className="sidebar">
            <Link to="/" className="sidebar-logo">
                <picture>
                    <source media="(max-width: 768px)" srcSet="/logo-icon.png" />
                    <img src="/logo.png" alt="Eco Grid Pulse" />
                </picture>
            </Link>
            <NavLink to="/" end className="sidebar-link">
                <Zap /> Energy
            </NavLink>
            <NavLink to="/reservations" className="sidebar-link">
                <CalendarDays /> Reservations
            </NavLink>
            <div className="sidebar-footer">
                {isAuthenticated ? (
                    <button type="button" className="sidebar-link" onClick={logout}>
                        <LogOut /> Log out
                    </button>
                ) : (
                    <NavLink to="/login" className="sidebar-link">
                        <LogIn /> Log in
                    </NavLink>
                )}
            </div>
        </nav>
    );
}
