import { useEffect, useState } from "react";

const WAKE_UP_HINT_DELAY_MS = 5000;

interface SpinnerProps {
    label: string;
    showWakeUpHint?: boolean;
}

export default function Spinner({ label, showWakeUpHint = false }: SpinnerProps) {
    const [isSlow, setIsSlow] = useState(false);

    useEffect(() => {
        if (!showWakeUpHint) return;

        const timer = setTimeout(() => setIsSlow(true), WAKE_UP_HINT_DELAY_MS);
        return () => clearTimeout(timer);
    }, [showWakeUpHint]);

    return (
        <div className="spinner" role="status">
            <span className="spinner-circle" />
            <p>{label}</p>
            {isSlow && (
                <p className="muted">The server is waking up after a break. This can take up to a minute.</p>
            )}
        </div>
    );
}
