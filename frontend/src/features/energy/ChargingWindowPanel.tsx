import { useState } from "react";
import ChargingWindowForm from "./ChargingWindowForm";
import ChargingWindowResult from "./ChargingWindowResult";
import { getChargingWindow } from "./energyApi";
import type { ChargingWindow } from "./types";

export default function ChargingWindowPanel() {
    const [chargingWindow, setChargingWindow] = useState<ChargingWindow | null>(null);

    const handleSearch = async (durationHours: number) => {
        setChargingWindow(await getChargingWindow(durationHours));
    };

    return (
        <section className="charging-window">
            <h2>Best charging window</h2>
            <ChargingWindowForm onSubmit={handleSearch} />
            {chargingWindow && <ChargingWindowResult chargingWindow={chargingWindow} />}
        </section>
    );
}
