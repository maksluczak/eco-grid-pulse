import { formatDateForBackend, getDaysInMonth, getFirstWeekdayOfMonth, isSameDay } from "../../../utils/date";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface CalendarGridProps {
    currentMonth: Date;
    selectedDate: Date | null;
    onSelectDate: (date: Date) => void;
    markedDays: string[];
}

export default function CalendarGrid({ currentMonth, selectedDate, onSelectDate, markedDays }: CalendarGridProps) {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const today = new Date();

    const getDayClassName = (date: Date) => {
        const classNames = ["calendar-day"];
        if (isSameDay(date, today)) classNames.push("is-today");
        else if (date < today) classNames.push("is-past");
        if (selectedDate && isSameDay(date, selectedDate)) classNames.push("is-selected");
        if (markedDays.includes(formatDateForBackend(date))) classNames.push("has-reservation");
        return classNames.join(" ");
    };

    return (
        <div className="calendar-grid">
            {WEEK_DAYS.map((day) => (
                <span key={day}>{day}</span>
            ))}
            {Array.from({ length: getFirstWeekdayOfMonth(year, month) }).map((_, index) => (
                <span key={`empty-${index}`} />
            ))}
            {Array.from({ length: getDaysInMonth(year, month) }).map((_, index) => {
                const date = new Date(year, month, index + 1);
                return (
                    <button key={index} type="button" className={getDayClassName(date)} onClick={() => onSelectDate(date)}>
                        {index + 1}
                    </button>
                );
            })}
        </div>
    );
}
