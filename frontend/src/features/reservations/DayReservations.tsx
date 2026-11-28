import { useSubmit } from "../../hooks/useSubmit";
import { formatTime } from "../../utils/date";
import type { Reservation } from "./types";

interface DayReservationsProps {
    reservations: Reservation[];
    onCancel: (id: number) => Promise<void>;
}

export default function DayReservations({ reservations, onCancel }: DayReservationsProps) {
    const { submit, error, isSubmitting } = useSubmit();

    return (
        <section>
            <h3>My reservations</h3>
            {reservations.length === 0 && <p>No reservations on this day.</p>}
            <ul>
                {reservations.map((reservation) => (
                    <li key={reservation.id}>
                        {formatTime(reservation.startTime)}–{formatTime(reservation.endTime)},
                        charger #{reservation.chargerId} ({reservation.reservationStatus})
                        {reservation.reservationStatus === "ACTIVE" && (
                            <button type="button" disabled={isSubmitting} onClick={() => submit(() => onCancel(reservation.id))}>
                                Cancel
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            {error && <p role="alert">{error}</p>}
        </section>
    );
}
