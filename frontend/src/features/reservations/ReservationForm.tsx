import { useEffect, useRef, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import DurationSelect from "../../components/DurationSelect";
import { useSubmit } from "../../hooks/useSubmit";
import { formatDateTime } from "../../utils/date";
import { useAuth } from "../auth/useAuth";
import type { AvailabilitySlot } from "./types";

interface ReservationFormProps {
    slot: AvailabilitySlot;
    durationHours: number;
    onDurationChange: (hours: number) => void;
    onSubmit: () => Promise<void>;
}

export default function ReservationForm({ slot, durationHours, onDurationChange, onSubmit }: ReservationFormProps) {
    const { status } = useAuth();
    const location = useLocation();
    const { submit, error, isSubmitting } = useSubmit();
    const formRef = useRef<HTMLFormElement>(null);
    const isBusy = isSubmitting || status === "checking";

    useEffect(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, []);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit(onSubmit);
    };

    return (
        <form ref={formRef} className="reservation-form" onSubmit={handleSubmit}>
            <p>Start: {formatDateTime(slot.startTime)}</p>
            <DurationSelect value={durationHours} onChange={onDurationChange} maxHours={slot.maxAvailableHours} />
            {status === "guest" ? (
                <Link to="/login" state={{ from: location }} className="button">Log in to book</Link>
            ) : (
                <button type="submit" className="button" disabled={isBusy}>
                    {isBusy && <span className="spinner-inline" aria-hidden="true" />}
                    {isSubmitting ? "Booking..." : "Book"}
                </button>
            )}
            {error && <p role="alert">{error}</p>}
        </form>
    );
}
