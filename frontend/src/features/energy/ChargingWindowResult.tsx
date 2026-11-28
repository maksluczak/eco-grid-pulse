import { formatDateTime } from "../../utils/date";
import type { ChargingWindow } from "./types";

export default function ChargingWindowResult({ chargingWindow }: { chargingWindow: ChargingWindow }) {
    return (
        <dl>
            <dt>Start</dt>
            <dd>{formatDateTime(chargingWindow.startTime)}</dd>
            <dt>End</dt>
            <dd>{formatDateTime(chargingWindow.endTime)}</dd>
            <dt>Clean energy</dt>
            <dd>{chargingWindow.cleanEnergyPercentage}%</dd>
        </dl>
    );
}
