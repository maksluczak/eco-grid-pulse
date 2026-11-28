import { ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

interface CalendarFooterProps {
    currentMonth: number;
    onPrevMonth: () => void;
    onNextMonth: () => void;
}

export default function CalendarFooter({ currentMonth, onPrevMonth, onNextMonth }: CalendarFooterProps) {
    return (
        <div className="calendar-footer">
            <button type="button" className="button-secondary" onClick={onPrevMonth} aria-label="Previous month">
                <ChevronLeft size={16} /> {MONTHS[(currentMonth + 11) % 12]}
            </button>
            <button type="button" className="button-secondary" onClick={onNextMonth} aria-label="Next month">
                {MONTHS[(currentMonth + 1) % 12]} <ChevronRight size={16} />
            </button>
        </div>
    );
}
