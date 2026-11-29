import { Link, useLocation } from "react-router";
import { login } from "../features/auth/authApi";
import AuthForm from "../features/auth/AuthForm";
import type { AuthRequest } from "../features/auth/types";
import { useAuth } from "../features/auth/useAuth";

export default function LoginPage() {
    const auth = useAuth();
    const { state } = useLocation();

    const handleLogin = async (data: AuthRequest) => {
        const response = await login(data);
        auth.login(response.token);
    };

    return (
        <section className="auth-page">
            <div className="card auth-card">
                <AuthForm title="Log in" submitLabel="Log in" onSubmit={handleLogin} />
                <p>No account yet? <Link to="/register" state={state}>Sign up</Link></p>
            </div>
        </section>
    );
}
