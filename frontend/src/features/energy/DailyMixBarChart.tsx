import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DAY_LABELS, FUEL_COLORS, TOOLTIP_STYLE } from "./constants";
import type { GenerationMixDay } from "./types";

export default function DailyMixBarChart({ days }: { days: GenerationMixDay[] }) {
    const data = days.map((day, index) => {
        const row: Record<string, string | number> = { day: DAY_LABELS[index] };
        day.sources.forEach((source) => {
            row[source.fuel] = source.percentage;
        });
        return row;
    });
    const fuels = days[0]?.sources.map((source) => source.fuel) ?? [];

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
                <CartesianGrid vertical={false} stroke="#DAE1E7" strokeDasharray="4 4" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} />
                <YAxis unit="%" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} allowDataOverflow axisLine={false} tickLine={false} width={44} />
                <Tooltip formatter={(value) => `${value}%`} contentStyle={TOOLTIP_STYLE} cursor={{ fill: "#FDFAF2" }} />
                <Legend iconType="circle" iconSize={8} formatter={(value) => <span className="chart-legend-text">{value}</span>} />
                {fuels.map((fuel) => (
                    <Bar key={fuel} dataKey={fuel} stackId="mix" fill={FUEL_COLORS[fuel]} maxBarSize={56} />
                ))}
            </BarChart>
        </ResponsiveContainer>
    );
}
