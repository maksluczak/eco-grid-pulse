import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { Charger } from "./types";

const UK_CENTER: [number, number] = [54.5, -3];
const UK_ZOOM = 5;
const MARKER_COLOR = "#74954F";
const SELECTED_COLOR = "#446C3A";

const hasLocation = (charger: Charger) => charger.latitude !== null && charger.longitude !== null;

interface ChargerMapProps {
    chargers: Charger[];
    selectedChargerId: number | null;
    onSelect: (charger: Charger) => void;
}

export default function ChargerMap({ chargers, selectedChargerId, onSelect }: ChargerMapProps) {
    return (
        <section className="card charger-map">
            <MapContainer center={UK_CENTER} zoom={UK_ZOOM} scrollWheelZoom={false}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <FitToChargers chargers={chargers} />
                {chargers.filter(hasLocation).map((charger) => {
                    const isSelected = charger.id === selectedChargerId;
                    const color = isSelected ? SELECTED_COLOR : MARKER_COLOR;

                    return (
                        <CircleMarker
                            key={charger.id}
                            center={[charger.latitude!, charger.longitude!]}
                            radius={isSelected ? 12 : 8}
                            pathOptions={{ color: "white", weight: 2, fillColor: color, fillOpacity: 1 }}
                            eventHandlers={{ click: () => onSelect(charger) }}
                        >
                            <Tooltip direction="top" offset={[0, -8]}>
                                <strong>{charger.name}</strong>
                                <br />
                                {charger.address} · {charger.maxChargerPowerKW} kW
                            </Tooltip>
                        </CircleMarker>
                    );
                })}
            </MapContainer>
        </section>
    );
}

function FitToChargers({ chargers }: { chargers: Charger[] }) {
    const map = useMap();

    useEffect(() => {
        const positions = chargers
            .filter(hasLocation)
            .map((charger): [number, number] => [charger.latitude!, charger.longitude!]);

        if (positions.length === 0) {
            map.setView(UK_CENTER, UK_ZOOM);
            return;
        }
        map.fitBounds(positions, { padding: [40, 40], maxZoom: 13 });
    }, [map, chargers]);

    return null;
}
