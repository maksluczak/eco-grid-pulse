import { PlugZap } from "lucide-react";
import { useState, type FormEvent } from "react";
import DurationSelect from "../../components/DurationSelect";
import { useSubmit } from "../../hooks/useSubmit";
import ChargingWindowResult from "./ChargingWindowResult";
import { getChargingWindow } from "./energyApi";
import type { ChargingWindow } from "./types";

interface ChargingWindowPanelProps {
    chargerId: number;
    onUse: (chargingWindow: ChargingWindow) => void;
}

export default function ChargingWindowPanel({ chargerId, onUse }: ChargingWindowPanelProps) {
    const [durationHours, setDurationHours] = useState(3);
    const [chargingWindow, setChargingWindow] = useState<ChargingWindow | null>(null);
    const { submit, error, isSubmitting } = useSubmit();

    const handleDurationChange = (hours: number) => {
        setDurationHours(hours);
        setChargingWindow(null);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setChargingWindow(null);
        submit(async () => setChargingWindow(await getChargingWindow(durationHours, chargerId)));
    };

    return (
        <section className="charging-window">
            <h3><PlugZap size={18} /> Cleanest free time</h3>
            <form onSubmit={handleSubmit}>
                <DurationSelect value={durationHours} onChange={handleDurationChange} />
                <button type="submit" className="button" disabled={isSubmitting}>
                    {isSubmitting && <span className="spinner-inline" aria-hidden="true" />}
                    {isSubmitting ? "Searching..." : "Find"}
                </button>
            </form>
            {error && <p role="alert">{error}</p>}
            {chargingWindow && (
                <div className="charging-window-result">
                    <ChargingWindowResult chargingWindow={chargingWindow} />
                    <button type="button" className="button-secondary" onClick={() => onUse(chargingWindow)}>
                        Use this time
                    </button>
                </div>
            )}
        </section>
    );
}
