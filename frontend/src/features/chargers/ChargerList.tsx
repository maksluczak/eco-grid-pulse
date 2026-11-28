import { useEffect, useRef } from "react";
import type { Charger } from "./types";

interface ChargerListProps {
    chargers: Charger[];
    selectedChargerId: number | null;
    onSelect: (charger: Charger) => void;
}

export default function ChargerList({ chargers, selectedChargerId, onSelect }: ChargerListProps) {
    const listRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const list = listRef.current;
        const selected = list?.querySelector<HTMLElement>('[aria-pressed="true"]');
        if (!list || !selected) return;

        const isVisible = selected.offsetTop >= list.scrollTop
            && selected.offsetTop + selected.offsetHeight <= list.scrollTop + list.clientHeight;
        if (!isVisible) list.scrollTop = selected.offsetTop;
    }, [selectedChargerId]);

    if (chargers.length === 0) return <p className="muted">No chargers found.</p>;

    return (
        <ul className="option-list" ref={listRef}>
            {chargers.map((charger) => (
                <li key={charger.id}>
                    <button
                        type="button"
                        className="option"
                        onClick={() => onSelect(charger)}
                        aria-pressed={charger.id === selectedChargerId}
                    >
                        <span className="option-text">
                            <strong>{charger.name}</strong>
                            <span className="muted">{charger.address}, {charger.city}</span>
                        </span>
                        <span className="badge">{charger.maxChargerPowerKW} kW</span>
                    </button>
                </li>
            ))}
        </ul>
    );
}
