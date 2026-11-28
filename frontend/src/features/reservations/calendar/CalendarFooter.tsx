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
            <button type="button" onClick={onPrevMonth} aria-label="Previous month">
                &lt; {MONTHS[(currentMonth + 11) % 12]}
            </button>
            <button type="button" onClick={onNextMonth} aria-label="Next month">
                {MONTHS[(currentMonth + 1) % 12]} &gt;
            </button>
        </div>
    );
}
