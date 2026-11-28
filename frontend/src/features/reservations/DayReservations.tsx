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
            {reservations.length === 0 && <p className="muted">No reservations on this day.</p>}
            <ul className="reservation-list">
                {reservations.map((reservation) => (
                    <li key={reservation.id}>
                        <strong>{formatTime(reservation.startTime)}–{formatTime(reservation.endTime)}</strong>
                        <span className="muted">Charger #{reservation.chargerId}</span>
                        <span className={`status status-${reservation.reservationStatus.toLowerCase()}`}>
                            {reservation.reservationStatus}
                        </span>
                        {reservation.reservationStatus === "ACTIVE" && (
                            <button
                                type="button"
                                className="button-secondary"
                                disabled={isSubmitting}
                                onClick={() => submit(() => onCancel(reservation.id))}
                            >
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
