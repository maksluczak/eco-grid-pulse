import { CalendarDays, LogIn, LogOut, PlugZap, Zap } from "lucide-react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../features/auth/useAuth";
import { useSubmit } from "../hooks/useSubmit";

export default function Sidebar() {
    const { status, logout } = useAuth();
    const { submit, error, isSubmitting } = useSubmit();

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
            <NavLink to="/book" className="sidebar-link">
                <PlugZap /> Book a charger
            </NavLink>
            <NavLink to="/my-reservations" className="sidebar-link">
                <CalendarDays /> My reservations
            </NavLink>
            <div className="sidebar-footer">
                {error && <p role="alert">Could not log out. Try again.</p>}
                {status === "authenticated" && (
                    <button type="button" className="sidebar-link" disabled={isSubmitting} onClick={() => submit(logout)}>
                        <LogOut /> Log out
                    </button>
                )}
                {status === "guest" && (
                    <NavLink to="/login" className="sidebar-link">
                        <LogIn /> Log in
                    </NavLink>
                )}
            </div>
        </nav>
    );
}
