import { useCallback, useState } from "react";
import { Link } from "react-router";
import PageHeader from "../components/PageHeader";
import Spinner from "../components/Spinner";
import ChargerMap from "../features/chargers/ChargerMap";
import ChargerPanel from "../features/chargers/ChargerPanel";
import { getCharger } from "../features/chargers/chargersApi";
import type { Charger } from "../features/chargers/types";
import { useChargers } from "../features/chargers/useChargers";
import ChargingWindowPanel from "../features/energy/ChargingWindowPanel";
import type { ChargingWindow } from "../features/energy/types";
import DayStrip from "../features/reservations/DayStrip";
import ReservationForm from "../features/reservations/ReservationForm";
import { createReservation, getAvailableSlots } from "../features/reservations/reservationsApi";
import SlotList from "../features/reservations/SlotList";
import type { Reservation } from "../features/reservations/types";
import { useBookingSelection } from "../features/reservations/useBookingSelection";
import { useFetch } from "../hooks/useFetch";
import { formatDate, formatTime, formatTimeRange } from "../utils/date";

const NO_CHARGERS: Charger[] = [];

export default function BookPage() {
    const [city, setCity] = useState("");
    const [booked, setBooked] = useState<Reservation | null>(null);
    const { days, chargerId, date, start, hours, updateSelection } = useBookingSelection();

    const chargers = useChargers(city);
    const loadCharger = useCallback(() => (chargerId ? getCharger(chargerId) : Promise.resolve(null)), [chargerId]);
    const charger = useFetch(loadCharger);
    const loadSlots = useCallback(
        () => (chargerId ? getAvailableSlots(chargerId, date) : Promise.resolve([])),
        [chargerId, date]
    );
    const slots = useFetch(loadSlots);

    const selectedSlot = slots.data?.find(
        (slot) => formatTime(slot.startTime) === start && slot.maxAvailableHours > 0
    ) ?? null;
    const durationHours = selectedSlot ? Math.min(hours, selectedSlot.maxAvailableHours) : hours;

    const changeSelection = (changes: Parameters<typeof updateSelection>[0]) => {
        setBooked(null);
        updateSelection(changes);
    };

    const handleUseWindow = (chargingWindow: ChargingWindow) => {
        changeSelection({
            date: chargingWindow.startTime.slice(0, 10),
            start: formatTime(chargingWindow.startTime),
            hours: String(chargingWindow.durationHours),
        });
    };

    const handleReserve = async () => {
        if (!chargerId || !selectedSlot) return;
        const reservation = await createReservation({ chargerId, startTime: selectedSlot.startTime, durationHours });
        changeSelection({ start: "" });
        setBooked(reservation);
        slots.reload();
    };

    return (
        <div className="page">
            <PageHeader title="Book a charger" subtitle="Choose a charger, find the cleanest free time and book it." />
            <div className="reservation-grid">
                <ChargerMap
                    chargers={chargers.data ?? NO_CHARGERS}
                    selectedChargerId={chargerId}
                    onSelect={(selected) => changeSelection({ charger: String(selected.id), start: "" })}
                />
                <section className="card">
                    <ChargerPanel
                        chargers={chargers.data}
                        isLoading={chargers.isLoading}
                        error={chargers.error}
                        selectedChargerId={chargerId}
                        onSearch={setCity}
                        onSelect={(selected) => changeSelection({ charger: String(selected.id), start: "" })}
                    />
                    {!chargerId && <p className="muted">Select a charger to see its cleanest time and free slots.</p>}
                    {charger.error && <p role="alert">{charger.error}</p>}
                    {chargerId && !charger.error && (
                        <>
                            <ChargingWindowPanel
                                key={`${chargerId}-${booked?.id}`}
                                chargerId={chargerId}
                                onUse={handleUseWindow}
                            />
                            <section>
                                <h3>Available slots · {charger.isLoading ? "..." : charger.data?.name}</h3>
                                <DayStrip
                                    days={days}
                                    selectedDay={date}
                                    onSelect={(day) => changeSelection({ date: day, start: "" })}
                                />
                                {booked && (
                                    <p role="status" className="success">
                                        Booked: {formatDate(booked.startTime)},{" "}
                                        {formatTimeRange(booked.startTime, booked.endTime)}.{" "}
                                        <Link to="/my-reservations">View my reservations</Link>
                                    </p>
                                )}
                                {slots.isLoading && <Spinner label="Loading available slots..." />}
                                {!slots.isLoading && slots.error && <p role="alert">{slots.error}</p>}
                                {!slots.isLoading && !slots.error && (
                                    <>
                                        {start && !selectedSlot && (
                                            <p role="alert">This time is no longer available. Choose another slot.</p>
                                        )}
                                        <SlotList
                                            slots={slots.data ?? []}
                                            selectedSlot={selectedSlot}
                                            onSelect={(slot) => changeSelection({ start: formatTime(slot.startTime) })}
                                        />
                                        {selectedSlot && (
                                            <ReservationForm
                                                key={selectedSlot.startTime}
                                                slot={selectedSlot}
                                                durationHours={durationHours}
                                                onDurationChange={(value) => changeSelection({ hours: String(value) })}
                                                onSubmit={handleReserve}
                                            />
                                        )}
                                    </>
                                )}
                            </section>
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}
