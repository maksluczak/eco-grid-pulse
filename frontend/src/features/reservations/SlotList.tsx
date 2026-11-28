import { formatTime } from "../../utils/date";
import type { AvailabilitySlot } from "./types";

interface SlotListProps {
    slots: AvailabilitySlot[];
    selectedSlot: AvailabilitySlot | null;
    onSelect: (slot: AvailabilitySlot) => void;
}

export default function SlotList({ slots, selectedSlot, onSelect }: SlotListProps) {
    const freeSlots = slots.filter((slot) => slot.maxAvailableHours > 0);

    if (freeSlots.length === 0) return <p className="muted">No available slots.</p>;

    return (
        <div className="slot-list">
            {freeSlots.map((slot) => (
                <button
                    key={slot.startTime}
                    type="button"
                    className="slot"
                    onClick={() => onSelect(slot)}
                    aria-pressed={slot.startTime === selectedSlot?.startTime}
                >
                    {formatTime(slot.startTime)}
                </button>
            ))}
        </div>
    );
}
