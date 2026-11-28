import { Activity, CalendarCheck, Leaf } from "lucide-react";
import StatTile from "../../components/StatTile";
import { DAY_LABELS } from "./constants";
import type { GenerationMixDay } from "./types";

export default function EnergySummary({ days }: { days: GenerationMixDay[] }) {
    const today = days[0];
    const cleanestIndex = days.reduce(
        (bestIndex, day, index) =>
            day.cleanEnergyPercentage > days[bestIndex].cleanEnergyPercentage ? index : bestIndex,
        0
    );
    const topSource = today.sources.reduce((top, source) => (source.percentage > top.percentage ? source : top));

    return (
        <>
            <StatTile
                icon={<Leaf />}
                label="Clean energy today"
                value={`${today.cleanEnergyPercentage}%`}
                hint="wind, solar, hydro, nuclear, biomass"
                percentage={today.cleanEnergyPercentage}
            />
            <StatTile
                icon={<CalendarCheck />}
                label="Cleanest day"
                value={`${days[cleanestIndex].cleanEnergyPercentage}%`}
                hint={DAY_LABELS[cleanestIndex]}
                percentage={days[cleanestIndex].cleanEnergyPercentage}
            />
            <StatTile
                icon={<Activity />}
                label="Top source today"
                value={`${topSource.percentage}%`}
                hint={topSource.fuel}
                percentage={topSource.percentage}
            />
        </>
    );
}
