import { ArrowRight, PlugZap } from "lucide-react";
import { Link } from "react-router";

export default function ChargeCta() {
    return (
        <section className="card card-dark charge-cta">
            <div className="stat-tile-label">
                <span className="icon-badge"><PlugZap /></span>
                Charge when it's cleanest
            </div>
            <p className="muted">Choose a charger and find its cleanest free time in the next 48 hours.</p>
            <Link to="/book" className="button">
                Find a time <ArrowRight size={16} />
            </Link>
        </section>
    );
}
