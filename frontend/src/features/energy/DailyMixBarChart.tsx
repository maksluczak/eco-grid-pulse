import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DAY_LABELS, FUEL_COLORS } from "./constants";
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
                <XAxis dataKey="day" />
                <YAxis unit="%" domain={[0, 100]} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
                {fuels.map((fuel) => (
                    <Bar key={fuel} dataKey={fuel} stackId="mix" fill={FUEL_COLORS[fuel]} />
                ))}
            </BarChart>
        </ResponsiveContainer>
    );
}
