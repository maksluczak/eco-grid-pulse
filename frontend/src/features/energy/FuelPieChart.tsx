import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { FUEL_COLORS, TOOLTIP_STYLE } from "./constants";
import FuelLegend from "./FuelLegend";
import type { GenerationMixDay } from "./types";

export default function FuelPieChart({ day }: { day: GenerationMixDay }) {
    const sources = [...day.sources].sort((first, second) => second.percentage - first.percentage);

    return (
        <div className="donut">
            <div className="donut-chart">
                <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                        <Pie data={sources} dataKey="percentage" nameKey="fuel" innerRadius="65%" stroke="none">
                            {sources.map((source) => (
                                <Cell key={source.fuel} fill={FUEL_COLORS[source.fuel]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => `${value}%`} contentStyle={TOOLTIP_STYLE} />
                    </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                    <strong>{day.cleanEnergyPercentage}%</strong>
                    <span className="muted">clean energy</span>
                </div>
            </div>
            <FuelLegend sources={sources} />
        </div>
    );
}
