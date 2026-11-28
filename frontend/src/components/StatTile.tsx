import type { ReactNode } from "react";

interface StatTileProps {
    icon: ReactNode;
    label: string;
    value: string;
    hint: string;
    percentage?: number;
}

export default function StatTile({ icon, label, value, hint, percentage }: StatTileProps) {
    return (
        <article className="card">
            <div className="stat-tile-label">
                <span className="icon-badge">{icon}</span>
                {label}
            </div>
            <p className="stat-tile-value">{value}</p>
            {percentage !== undefined && (
                <div className="meter">
                    <span style={{ width: `${percentage}%` }} />
                </div>
            )}
            <p className="muted capitalize">{hint}</p>
        </article>
    );
}
