import { formatWeekday } from "../../utils/date";

interface DayStripProps {
    days: string[];
    selectedDay: string;
    onSelect: (day: string) => void;
}

export default function DayStrip({ days, selectedDay, onSelect }: DayStripProps) {
    return (
        <div className="day-strip">
            {days.map((day, index) => (
                <button
                    key={day}
                    type="button"
                    className="day"
                    onClick={() => onSelect(day)}
                    aria-pressed={day === selectedDay}
                >
                    {index === 0 ? "Today" : formatWeekday(day)}
                    <strong>{Number(day.slice(8))}</strong>
                </button>
            ))}
        </div>
    );
}
