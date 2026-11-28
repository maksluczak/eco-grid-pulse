import { Link, useNavigate } from "react-router";
import { login } from "../features/auth/authApi";
import AuthForm from "../features/auth/AuthForm";
import { useAuth } from "../features/auth/useAuth";
import type { AuthRequest } from "../features/auth/types";

export default function LoginPage() {
    const auth = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (data: AuthRequest) => {
        const response = await login(data);
        auth.login(response.token);
        navigate("/reservations");
    };

    return (
        <section className="auth-page">
            <div className="card auth-card">
                <AuthForm title="Log in" submitLabel="Log in" onSubmit={handleLogin} />
                <p>No account yet? <Link to="/register">Sign up</Link></p>
            </div>
        </section>
    );
}
