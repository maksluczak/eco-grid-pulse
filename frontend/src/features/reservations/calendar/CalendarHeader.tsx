export default function CalendarHeader({ currentMonth }: { currentMonth: Date }) {
    const title = currentMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

    return <h2>{title}</h2>;
}
