import { useState } from "react";
import CalendarFooter from "./CalendarFooter";
import CalendarGrid from "./CalendarGrid";
import CalendarHeader from "./CalendarHeader";

interface CalendarProps {
    selectedDate: Date | null;
    onSelectDate: (date: Date) => void;
    markedDays: string[];
}

export default function Calendar({ selectedDate, onSelectDate, markedDays }: CalendarProps) {
    const [currentMonth, setCurrentMonth] = useState(() => {
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), 1);
    });

    const changeMonth = (offset: number) => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
    };

    return (
        <section>
            <CalendarHeader currentMonth={currentMonth} />
            <CalendarGrid
                currentMonth={currentMonth}
                selectedDate={selectedDate}
                onSelectDate={onSelectDate}
                markedDays={markedDays}
            />
            <CalendarFooter
                currentMonth={currentMonth.getMonth()}
                onPrevMonth={() => changeMonth(-1)}
                onNextMonth={() => changeMonth(1)}
            />
        </section>
    );
}
