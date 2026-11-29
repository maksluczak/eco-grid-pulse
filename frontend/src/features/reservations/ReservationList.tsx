import { useSubmit } from "../../hooks/useSubmit";
import { formatDate, formatTimeRange, formatWeekday } from "../../utils/date";
import type { Reservation } from "./types";

interface ReservationListProps {
    reservations: Reservation[];
    onCancel: (id: number) => Promise<void>;
}

export default function ReservationList({ reservations, onCancel }: ReservationListProps) {
    const { submit, error, isSubmitting } = useSubmit();

    if (reservations.length === 0) return <p className="muted">No reservations here.</p>;

    return (
        <>
            {error && <p role="alert">{error}</p>}
            <ul className="reservation-list">
                {reservations.map((reservation) => (
                    <li key={reservation.id}>
                        <div>
                            <strong>
                                {formatWeekday(reservation.startTime)} {formatDate(reservation.startTime)},{" "}
                                {formatTimeRange(reservation.startTime, reservation.endTime)}
                            </strong>
                            <p>{reservation.chargerName}</p>
                            <p className="muted">{reservation.chargerAddress}, {reservation.chargerCity}</p>
                        </div>
                        {reservation.cancellable && (
                            <button
                                type="button"
                                className="button-secondary"
                                disabled={isSubmitting}
                                onClick={() => submit(() => onCancel(reservation.id))}
                            >
                                Cancel
                            </button>
                        )}
                        {reservation.reservationStatus === "ACTIVE" && !reservation.cancellable && (
                            <span className="status status-active">In progress</span>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}
