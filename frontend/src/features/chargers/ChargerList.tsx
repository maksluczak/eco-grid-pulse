import type { Charger } from "./types";

interface ChargerListProps {
    chargers: Charger[];
    selectedChargerId: number | null;
    onSelect: (charger: Charger) => void;
}

export default function ChargerList({ chargers, selectedChargerId, onSelect }: ChargerListProps) {
    if (chargers.length === 0) return <p>No chargers found.</p>;

    return (
        <ul>
            {chargers.map((charger) => (
                <li key={charger.id}>
                    <button type="button" onClick={() => onSelect(charger)} aria-pressed={charger.id === selectedChargerId}>
                        {charger.name} – {charger.address}, {charger.city} ({charger.maxChargerPowerKW} kW)
                    </button>
                </li>
            ))}
        </ul>
    );
}
