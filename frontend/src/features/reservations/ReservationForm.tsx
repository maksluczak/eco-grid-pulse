import { useState, type FormEvent } from "react";
import DurationSelect from "../../components/DurationSelect";
import { useSubmit } from "../../hooks/useSubmit";
import { formatDateTime } from "../../utils/date";
import type { AvailabilitySlot } from "./types";

interface ReservationFormProps {
    slot: AvailabilitySlot;
    onSubmit: (durationHours: number) => Promise<void>;
}

export default function ReservationForm({ slot, onSubmit }: ReservationFormProps) {
    const [durationHours, setDurationHours] = useState(1);
    const { submit, error, isSubmitting } = useSubmit();

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit(() => onSubmit(durationHours));
    };

    return (
        <form className="reservation-form" onSubmit={handleSubmit}>
            <p>Start: {formatDateTime(slot.startTime)}</p>
            <DurationSelect value={durationHours} onChange={setDurationHours} maxHours={slot.maxAvailableHours} />
            <button type="submit" className="button" disabled={isSubmitting}>
                {isSubmitting && <span className="spinner-inline" aria-hidden="true" />}
                {isSubmitting ? "Booking..." : "Book"}
            </button>
            {error && <p role="alert">{error}</p>}
        </form>
    );
}
