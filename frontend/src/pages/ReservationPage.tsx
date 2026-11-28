import { useCallback, useState } from "react";
import ChargerPanel from "../features/chargers/ChargerPanel";
import MapPlaceholder from "../features/chargers/MapPlaceholder";
import type { Charger } from "../features/chargers/types";
import Calendar from "../features/reservations/calendar/Calendar";
import DayReservations from "../features/reservations/DayReservations";
import ReservationForm from "../features/reservations/ReservationForm";
import { cancelReservation, createReservation, getAvailableSlots, getMyReservations } from "../features/reservations/reservationsApi";
import SlotList from "../features/reservations/SlotList";
import type { AvailabilitySlot } from "../features/reservations/types";
import { useFetch } from "../hooks/useFetch";
import { formatDateForBackend } from "../utils/date";

export default function ReservationPage() {
    const [selectedCharger, setSelectedCharger] = useState<Charger | null>(null);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedSlot, setSelectedSlot] = useState<AvailabilitySlot | null>(null);
    const dateKey = formatDateForBackend(selectedDate);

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
        <div className="reservation-page">
            <MapPlaceholder />
            <div className="reservation-panel">
                <ChargerPanel selectedChargerId={selectedCharger?.id ?? null} onSelect={handleSelectCharger} />
                <Calendar selectedDate={selectedDate} onSelectDate={handleSelectDate} markedDays={reservedDays} />
                {reservations.error && <p role="alert">{reservations.error}</p>}
                <DayReservations reservations={dayReservations} onCancel={handleCancel} />
                {selectedCharger && (
                    <SlotList slots={slots.data ?? []} selectedSlot={selectedSlot} onSelect={setSelectedSlot} />
                )}
                {selectedSlot && (
                    <ReservationForm key={selectedSlot.startTime} slot={selectedSlot} onSubmit={handleReserve} />
                )}
            </div>
        </div>
    );
}
