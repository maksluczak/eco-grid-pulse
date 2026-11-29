import { useSearchParams } from "react-router";
import { getNextDays, getUkToday } from "../../utils/date";

const DAYS_COUNT = 14;

interface BookingSelection {
    charger: string;
    date: string;
    start: string;
    hours: string;
}

export function useBookingSelection() {
    const [params, setParams] = useSearchParams();
    const days = getNextDays(getUkToday(), DAYS_COUNT);
    const date = params.get("date") ?? "";

    const updateSelection = (changes: Partial<BookingSelection>) => {
        setParams((current) => ({ ...Object.fromEntries(current), ...changes }), { replace: true });
    };

    return {
        days,
        chargerId: Number(params.get("charger")) || null,
        date: days.includes(date) ? date : days[0],
        start: params.get("start") ?? "",
        hours: Number(params.get("hours")) || 1,
        updateSelection,
    };
}
