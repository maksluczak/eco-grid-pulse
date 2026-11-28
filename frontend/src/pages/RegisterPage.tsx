import { Link, useNavigate } from "react-router";
import { register } from "../features/auth/authApi";
import AuthForm from "../features/auth/AuthForm";
import { useAuth } from "../features/auth/useAuth";
import type { AuthRequest } from "../features/auth/types";

export default function RegisterPage() {
    const auth = useAuth();
    const navigate = useNavigate();

    const handleRegister = async (data: AuthRequest) => {
        const response = await register(data);
        auth.login(response.token);
        navigate("/reservations");
    };

    return (
        <section>
            <AuthForm title="Sign up" submitLabel="Create account" onSubmit={handleRegister} />
            <p>Already have an account? <Link to="/login">Log in</Link></p>
        </section>
    );
}
