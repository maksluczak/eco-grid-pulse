import { Link, useLocation } from "react-router";
import { register } from "../features/auth/authApi";
import AuthForm from "../features/auth/AuthForm";
import type { AuthRequest } from "../features/auth/types";
import { useAuth } from "../features/auth/useAuth";

export default function RegisterPage() {
    const auth = useAuth();
    const { state } = useLocation();

    const handleRegister = async (data: AuthRequest) => {
        const response = await register(data);
        auth.login(response.token);
    };

    return (
        <section className="auth-page">
            <div className="card auth-card">
                <AuthForm title="Sign up" submitLabel="Create account" onSubmit={handleRegister} />
                <p>Already have an account? <Link to="/login" state={state}>Log in</Link></p>
            </div>
        </section>
    );
}
