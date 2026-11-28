import { Cell, Label, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { FUEL_COLORS } from "./constants";
import type { GenerationMixDay } from "./types";

export default function FuelPieChart({ day }: { day: GenerationMixDay }) {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie data={day.sources} dataKey="percentage" nameKey="fuel" innerRadius="55%">
                    {day.sources.map((source) => (
                        <Cell key={source.fuel} fill={FUEL_COLORS[source.fuel]} />
                    ))}
                    <Label value={`${day.cleanEnergyPercentage}% clean`} position="center" />
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
}
