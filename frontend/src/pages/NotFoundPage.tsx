import { Link } from "react-router";

export default function NotFoundPage() {
    return (
        <section className="auth-page">
            <div className="card auth-card">
                <h1>404</h1>
                <p>Page not found.</p>
                <Link to="/" className="button">Back to home</Link>
            </div>
        </section>
    );
}
