import { PlugZap } from "lucide-react";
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
        <section className="card card-dark charging-window">
            <div className="stat-tile-label">
                <span className="icon-badge"><PlugZap /></span>
                Best charging window
            </div>
            {chargingWindow
                ? <ChargingWindowResult chargingWindow={chargingWindow} />
                : <p className="muted">Pick how long you need to charge.</p>}
            <ChargingWindowForm onSubmit={handleSearch} />
        </section>
    );
}
