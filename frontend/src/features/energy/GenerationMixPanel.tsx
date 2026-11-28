import { useState } from "react";
import { DAY_LABELS } from "./constants";
import DailyMixBarChart from "./DailyMixBarChart";
import FuelPieChart from "./FuelPieChart";
import type { GenerationMixDay } from "./types";

export default function GenerationMixPanel({ days }: { days: GenerationMixDay[] }) {
    const [selectedDay, setSelectedDay] = useState(0);

    return (
        <div className="mix-grid">
            <section className="card">
                <div className="card-header">
                    <h2>Generation mix</h2>
                    <div className="tabs">
                        {days.map((day, index) => (
                            <button
                                key={day.date}
                                type="button"
                                className="tab"
                                onClick={() => setSelectedDay(index)}
                                aria-pressed={index === selectedDay}
                            >
                                {DAY_LABELS[index]}
                            </button>
                        ))}
                    </div>
                </div>
                <FuelPieChart day={days[selectedDay]} />
            </section>
            <section className="card">
                <h2>3-day comparison</h2>
                <DailyMixBarChart days={days} />
            </section>
        </div>
    );
}
