import { useCallback, useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import ChargerList from "./ChargerList";
import ChargerSearch from "./ChargerSearch";
import { getChargers, getChargersByCity } from "./chargersApi";
import type { Charger } from "./types";

interface ChargerPanelProps {
    selectedChargerId: number | null;
    onSelect: (charger: Charger) => void;
}

export default function ChargerPanel({ selectedChargerId, onSelect }: ChargerPanelProps) {
    const [city, setCity] = useState("");
    const loadChargers = useCallback(() => (city ? getChargersByCity(city) : getChargers()), [city]);
    const { data, error, isLoading } = useFetch(loadChargers);

    return (
        <section>
            <h2>Chargers</h2>
            <ChargerSearch onSearch={setCity} />
            {isLoading && <p>Loading...</p>}
            {error && <p role="alert">{error}</p>}
            {data && <ChargerList chargers={data} selectedChargerId={selectedChargerId} onSelect={onSelect} />}
        </section>
    );
}
