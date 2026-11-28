import { useCallback, useState } from "react";
import PageHeader from "../components/PageHeader";
import Spinner from "../components/Spinner";
import ChargerMap from "../features/chargers/ChargerMap";
import ChargerPanel from "../features/chargers/ChargerPanel";
import type { Charger } from "../features/chargers/types";
import { useChargers } from "../features/chargers/useChargers";
import Calendar from "../features/reservations/calendar/Calendar";
import DayReservations from "../features/reservations/DayReservations";
import ReservationForm from "../features/reservations/ReservationForm";
import { cancelReservation, createReservation, getAvailableSlots, getMyReservations } from "../features/reservations/reservationsApi";
import SlotList from "../features/reservations/SlotList";
import type { AvailabilitySlot } from "../features/reservations/types";
import { useFetch } from "../hooks/useFetch";
import { formatDate, formatDateForBackend } from "../utils/date";

const NO_CHARGERS: Charger[] = [];

export default function ReservationPage() {
    const [city, setCity] = useState("");
    const [selectedCharger, setSelectedCharger] = useState<Charger | null>(null);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
    const dateKey = formatDateForBackend(selectedDate);

    const chargers = useChargers(city);
    const reservations = useFetch(getMyReservations);
    const loadSlots = useCallback(
        () => (selectedCharger ? getAvailableSlots(selectedCharger.id, dateKey) : Promise.resolve([])),
        [selectedCharger, dateKey]
    );
    const slots = useFetch(loadSlots);

    const myReservations = reservations.data ?? [];
    const reservedDays = myReservations
        .filter((reservation) => reservation.reservationStatus !== "CANCELED")
        .map((reservation) => reservation.startTime.slice(0, 10));
    const dayReservations = myReservations.filter((reservation) => reservation.startTime.startsWith(dateKey));

    const refresh = () => {
        setSelectedSlot(null);
        reservations.reload();
        slots.reload();
    };

    const handleSelectCharger = (charger: Charger) => {
        setSelectedCharger(charger);
        setSelectedSlot(null);
    };

    const handleSelectDate = (date: Date) => {
        setSelectedDate(date);
        setSelectedSlot(null);
    };

    const handleReserve = async (durationHours: number) => {
        if (!selectedCharger || !selectedSlot) return;
        await createReservation({ chargerId: selectedCharger.id, startTime: selectedSlot.startTime, durationHours });
        refresh();
    };

    const handleCancel = async (id: number) => {
        await cancelReservation(id);
        refresh();
    };

    return (
        <div className="page">
            <PageHeader title="Reservations" subtitle="Find a charger, pick a day and book a free slot." />
            <div className="reservation-grid">
                <div className="reservation-column">
                    <ChargerMap
                        chargers={chargers.data ?? NO_CHARGERS}
                        selectedChargerId={selectedCharger?.id ?? null}
                        onSelect={handleSelectCharger}
                    />
                    <section className="card">
                        <Calendar selectedDate={selectedDate} onSelectDate={handleSelectDate} markedDays={reservedDays} />
                        {reservations.error && <p role="alert">{reservations.error}</p>}
                        {reservations.isLoading && !reservations.data
                            ? <Spinner label="Loading your reservations..." />
                            : <DayReservations reservations={dayReservations} onCancel={handleCancel} />}
                    </section>
                </div>
                <div className="reservation-column">
                    <section className="card">
                        <ChargerPanel
                            chargers={chargers.data}
                            isLoading={chargers.isLoading}
                            error={chargers.error}
                            selectedChargerId={selectedCharger?.id ?? null}
                            onSearch={setCity}
                            onSelect={handleSelectCharger}
                        />
                        <section>
                            <h3>Available slots · {formatDate(dateKey)}</h3>
                            {!selectedCharger && <p className="muted">Select a charger to see available slots.</p>}
                            {selectedCharger && slots.isLoading && <Spinner label="Loading available slots..." />}
                            {selectedCharger && !slots.isLoading && (
                                <SlotList slots={slots.data ?? []} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
                            )}
                            {selectedSlot && (
                                <ReservationForm key={selectedSlot.startTime} slot={selectedSlot} onSubmit={handleReserve} />
                            )}
                        </section>
                    </section>
                </div>
            </div>
        </div>
    );
}
