import { formatDate, formatTime } from "../../utils/date";
import type { ChargingWindow } from "./types";

export default function ChargingWindowResult({ chargingWindow }: { chargingWindow: ChargingWindow }) {
    return (
        <>
            <p className="stat-tile-value">
                {formatTime(chargingWindow.startTime)}–{formatTime(chargingWindow.endTime)}
            </p>
            <div className="meter">
                <span style={{ width: `${chargingWindow.cleanEnergyPercentage}%` }} />
            </div>
            <p className="muted">
                {formatDate(chargingWindow.startTime)} · {chargingWindow.cleanEnergyPercentage}% clean energy
            </p>
        </>
    );
}
