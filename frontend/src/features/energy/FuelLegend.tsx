import { FUEL_COLORS } from "./constants";
import type { FuelShare } from "./types";

export default function FuelLegend({ sources }: { sources: FuelShare[] }) {
    return (
        <ul className="legend">
            {sources.map((source) => (
                <li key={source.fuel}>
                    <span className="legend-dot" style={{ background: FUEL_COLORS[source.fuel] }} />
                    {source.fuel}
                    <span className="legend-value">{source.percentage}%</span>
                </li>
            ))}
        </ul>
    );
}
