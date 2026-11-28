import { Link, NavLink } from "react-router";
import { useAuth } from "../features/auth/useAuth";

export default function Sidebar() {
    const { isAuthenticated, logout } = useAuth();

    return (
        <nav className="sidebar">
            <Link to="/" className="sidebar-logo">EGP</Link>
            <NavLink to="/" end>Energy</NavLink>
            <NavLink to="/reservations">Reservations</NavLink>
            {isAuthenticated
                ? <button type="button" onClick={logout}>Log out</button>
                : <NavLink to="/login">Log in</NavLink>}
        </nav>
    );
}
