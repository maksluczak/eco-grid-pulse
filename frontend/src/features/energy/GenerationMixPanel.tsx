import { useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import { DAY_LABELS } from "./constants";
import DailyMixBarChart from "./DailyMixBarChart";
import { getGenerationMix } from "./energyApi";
import FuelPieChart from "./FuelPieChart";

export default function GenerationMixPanel() {
    const { data, error, isLoading } = useFetch(getGenerationMix);
    const [selectedDay, setSelectedDay] = useState(0);

    if (isLoading) return <p>Loading generation mix...</p>;
    if (error || !data) return <p role="alert">{error}</p>;

    return (
        <section className="generation-mix">
            <div>
                <h2>Generation mix</h2>
                {data.days.map((day, index) => (
                    <button key={day.date} onClick={() => setSelectedDay(index)} disabled={index === selectedDay}>
                        {DAY_LABELS[index]}
                    </button>
                ))}
                <FuelPieChart day={data.days[selectedDay]} />
            </div>
            <div>
                <h2>3-day comparison</h2>
                <DailyMixBarChart days={data.days} />
            </div>
        </section>
    );
}
