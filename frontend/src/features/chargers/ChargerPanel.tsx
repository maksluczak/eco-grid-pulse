import { CalendarDays } from "lucide-react";
import { Link } from "react-router";
import Spinner from "../../components/Spinner";
import ChargerList from "./ChargerList";
import ChargerSearch from "./ChargerSearch";
import type { Charger } from "./types";

interface ChargerPanelProps {
    chargers: Charger[] | null;
    isLoading: boolean;
    error: string | null;
    selectedChargerId: number | null;
    onSearch: (city: string) => void;
    onSelect: (charger: Charger) => void;
}

export default function ChargerPanel({ chargers, isLoading, error, selectedChargerId, onSearch, onSelect }: ChargerPanelProps) {
    return (
        <section className="charger-panel">
            <div className="card-header">
                <h2>Chargers</h2>
                <Link to="/my-reservations" className="button-secondary">
                    <CalendarDays size={16} /> My reservations
                </Link>
            </div>
            <ChargerSearch onSearch={onSearch} />
            {isLoading && <Spinner label="Loading chargers..." showWakeUpHint />}
            {error && <p role="alert">{error}</p>}
            {!isLoading && chargers && <ChargerList chargers={chargers} selectedChargerId={selectedChargerId} onSelect={onSelect} />}
        </section>
    );
}
