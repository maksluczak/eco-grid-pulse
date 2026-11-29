import { formatDate, formatTimeRange, formatWeekday } from "../../utils/date";
import type { ChargingWindow } from "./types";

export default function ChargingWindowResult({ chargingWindow }: { chargingWindow: ChargingWindow }) {
    const { startTime, endTime, cleanEnergyPercentage } = chargingWindow;

    return (
        <div>
            <strong>{formatWeekday(startTime)} {formatDate(startTime)}, {formatTimeRange(startTime, endTime)}</strong>
            <p className="muted">{cleanEnergyPercentage}% clean energy</p>
        </div>
    );
}
