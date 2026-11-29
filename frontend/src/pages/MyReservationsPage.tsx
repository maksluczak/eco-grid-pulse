import { useCallback, useState } from "react";
import { Link } from "react-router";
import PageHeader from "../components/PageHeader";
import Spinner from "../components/Spinner";
import Calendar from "../features/reservations/calendar/Calendar";
import ReservationList from "../features/reservations/ReservationList";
import { cancelReservation, getMyReservations } from "../features/reservations/reservationsApi";
import type { ReservationStatus } from "../features/reservations/types";
import { useFetch } from "../hooks/useFetch";
import { formatDateForBackend } from "../utils/date";

const TABS: { status: ReservationStatus; label: string }[] = [
    { status: "ACTIVE", label: "Current" },
    { status: "COMPLETED", label: "Completed" },
    { status: "CANCELED", label: "Cancelled" },
];

export default function MyReservationsPage() {
    const [status, setStatus] = useState<ReservationStatus>("ACTIVE");
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const loadReservations = useCallback(() => getMyReservations(status), [status]);
    const { data, error, isLoading, reload } = useFetch(loadReservations);

    const reservations = isLoading || !data ? [] : data;
    const markedDays = reservations.map((reservation) => reservation.startTime.slice(0, 10));
    const visibleReservations = selectedDate
        ? reservations.filter((reservation) => reservation.startTime.startsWith(formatDateForBackend(selectedDate)))
        : reservations;

    const handleSelectStatus = (newStatus: ReservationStatus) => {
        setStatus(newStatus);
        setSelectedDate(null);
    };

    const handleCancel = async (id: number) => {
        await cancelReservation(id);
        reload();
    };

    return (
        <div className="page">
            <div className="card-header">
                <PageHeader title="My reservations" subtitle="Check, filter and cancel your bookings." />
                <Link to="/book" className="button">Book a charger</Link>
            </div>
            <div className="my-reservations-grid">
                <section className="card">
                    <div className="tabs">
                        {TABS.map((tab) => (
                            <button
                                key={tab.status}
                                type="button"
                                className="tab"
                                onClick={() => handleSelectStatus(tab.status)}
                                aria-pressed={tab.status === status}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    {isLoading && <Spinner label="Loading your reservations..." showWakeUpHint />}
                    {!isLoading && error && <p role="alert">{error}</p>}
                    {!isLoading && !error && (
                        <ReservationList reservations={visibleReservations} onCancel={handleCancel} />
                    )}
                </section>
                <section className="card">
                    <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} markedDays={markedDays} />
                    {selectedDate && (
                        <button type="button" className="button-secondary" onClick={() => setSelectedDate(null)}>
                            Show all days
                        </button>
                    )}
                </section>
            </div>
        </div>
    );
}
